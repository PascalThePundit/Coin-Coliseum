use anchor_lang::prelude::*;
use anchor_lang::solana_program::program::invoke;
use anchor_lang::solana_program::system_instruction;
use anchor_spl::token::{self, Mint, Token, TokenAccount, Transfer, mint_to};
use switchboard_vrf::VrfAccount;
use std::string::String;

mod tournament;
mod matchmaking;

declare_id!("11111111111111111111111111111112");

#[program]
pub mod coin_coliseum {

    pub fn play_round_luck(ctx: Context<PlayRound>, round_index: u8) -> Result<()> {
        let battle = &mut ctx.accounts.battle;
        require!(battle.mode == ArenaMode::Luck, ErrorCode::WrongArenaMode);
        require!(round_index < 10, ErrorCode::InvalidRoundIndex);
        require!(battle.status == BattleStatus::Active, ErrorCode::BattleNotActive);
        let vrf = &mut ctx.accounts.vrf;
        let random_result = vrf.get_result()?;
        let winner_idx = (random_result % 2) as usize;
        battle.round_results[round_index as usize] = if winner_idx == 0 { RoundResult::Player0Win } else { RoundResult::Player1Win };
        battle.player_wins[winner_idx] += 1;
        battle.current_round += 1;
        if battle.player_wins[winner_idx] == 6 {
            battle.overall_winner = battle.players[winner_idx];
            battle.status = BattleStatus::Finished;
        }
        if battle.current_round == 10 && battle.player_wins[0] == 5 && battle.player_wins[1] == 5 {
            battle.sudden_death_triggered = true;
        }
        Ok(())
    }

    pub fn resolve_sudden_death(ctx: Context<PlayRound>) -> Result<()> {
        let battle = &mut ctx.accounts.battle;
        require!(battle.sudden_death_triggered, ErrorCode::SuddenDeathNotTriggered);
        let vrf = &mut ctx.accounts.vrf;
        let random_result = vrf.get_result()?;
        let winner_idx = (random_result % 2) as usize;
        battle.round_results[10] = if winner_idx == 0 { RoundResult::Player0Win } else { RoundResult::Player1Win };
        battle.overall_winner = battle.players[winner_idx];
        battle.status = BattleStatus::Finished;
        Ok(())
    }
    pub fn resolve_round_skill(
        ctx: Context<ResolveRoundSkill>,
        round_index: u8,
    ) -> Result<()> {
        let battle = &mut ctx.accounts.battle;
        require!(battle.mode == ArenaMode::Skill, ErrorCode::WrongArenaMode);
        require!(round_index < 7, ErrorCode::InvalidRoundIndex);
        let reveals = &battle.rps_reveals[round_index as usize];
        require!(reveals[0].is_some() && reveals[1].is_some(), ErrorCode::RevealNotComplete);
        let p0 = reveals[0].unwrap();
        let p1 = reveals[1].unwrap();
        let result = match (p0, p1) {
            (RpsMove::Rock, RpsMove::Scissors) => RoundResult::Player0Win,
            (RpsMove::Scissors, RpsMove::Paper) => RoundResult::Player0Win,
            (RpsMove::Paper, RpsMove::Rock) => RoundResult::Player0Win,
            (RpsMove::Scissors, RpsMove::Rock) => RoundResult::Player1Win,
            (RpsMove::Paper, RpsMove::Scissors) => RoundResult::Player1Win,
            (RpsMove::Rock, RpsMove::Paper) => RoundResult::Player1Win,
            _ => RoundResult::Draw,
        };
        battle.round_results[round_index as usize] = result;
        match result {
            RoundResult::Player0Win => battle.player_wins[0] += 1,
            RoundResult::Player1Win => battle.player_wins[1] += 1,
            _ => {}
        }
        // End match if someone reaches 3 wins
        if battle.player_wins[0] == 3 {
            battle.overall_winner = battle.players[0];
            battle.status = BattleStatus::Finished;
        } else if battle.player_wins[1] == 3 {
            battle.overall_winner = battle.players[1];
            battle.status = BattleStatus::Finished;
        }
        // After 5 rounds, if tied, trigger sudden death
        if round_index == 4 && battle.player_wins[0] == battle.player_wins[1] {
            battle.sudden_death_triggered = true;
        }
        Ok(())
    }
    pub fn commit_move(
        ctx: Context<CommitMove>,
        round_index: u8,
        commit_hash: [u8; 32],
    ) -> Result<()> {
        let battle = &mut ctx.accounts.battle;
        require!(battle.mode == ArenaMode::Skill, ErrorCode::WrongArenaMode);
        require!(round_index < 7, ErrorCode::InvalidRoundIndex);
        let player_idx = if ctx.accounts.player.key() == battle.players[0] { 0 } else { 1 };
        battle.rps_commits[round_index as usize][player_idx] = commit_hash;
        Ok(())
    }

    pub fn reveal_move(
        ctx: Context<RevealMove>,
        round_index: u8,
        rps_move: RpsMove,
        salt: [u8; 32],
    ) -> Result<()> {
        let battle = &mut ctx.accounts.battle;
        require!(battle.mode == ArenaMode::Skill, ErrorCode::WrongArenaMode);
        require!(round_index < 7, ErrorCode::InvalidRoundIndex);
        let player_idx = if ctx.accounts.player.key() == battle.players[0] { 0 } else { 1 };
        // Verify commit
        let mut hasher = sha2::Sha256::new();
        hasher.update(&[rps_move as u8]);
        hasher.update(&salt);
        let hash = hasher.finalize();
        require!(battle.rps_commits[round_index as usize][player_idx] == hash[..], ErrorCode::CommitRevealMismatch);
        battle.rps_reveals[round_index as usize][player_idx] = Some(rps_move);
        Ok(())
    }
    use super::*;

    pub fn create_battle(
        ctx: Context<CreateBattle>,
    mode: u8,
    coin: Pubkey,
    stake_amount: u64,
    ) -> Result<()> {
        let battle = &mut ctx.accounts.battle;
        battle.players = [ctx.accounts.player.key(), Pubkey::default()];
        battle.chosen_coins = [coin, Pubkey::default()];
        battle.stake_amount = stake_amount;
        battle.current_round = 0;
        battle.player_wins = [0, 0];
        battle.sudden_death_triggered = false;
        battle.overall_winner = Pubkey::default();
        battle.status = BattleStatus::Pending;
        battle.mode = if mode == 0 { ArenaMode::Skill } else { ArenaMode::Luck };
        // Set round_results size based on mode
        if battle.mode == ArenaMode::Skill {
            battle.round_results = [RoundResult::None; 7];
            battle.rps_commits = [[0u8; 32]; 7];
            battle.rps_reveals = [[None, None]; 7];
        } else {
            battle.round_results = [RoundResult::None; 11];
            battle.rps_commits = [[0u8; 32]; 7];
            battle.rps_reveals = [[None, None]; 7];
        }

        // Transfer stake to treasury
        token::transfer(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.player_token_account.to_account_info(),
                    to: ctx.accounts.treasury.to_account_info(),
                    authority: ctx.accounts.player.to_account_info(),
                },
            ),
            stake_amount,
        )?;

        Ok(())
    }

    pub fn join_battle(
        ctx: Context<JoinBattle>,
        coin: Pubkey,
    ) -> Result<()> {
        let battle = &mut ctx.accounts.battle;
        require!(battle.status == BattleStatus::Pending, ErrorCode::BattleNotPending);
        
        battle.players[1] = ctx.accounts.player.key();
        battle.chosen_coins[1] = coin;
        battle.status = BattleStatus::Active;

        // Transfer stake to treasury
        token::transfer(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.player_token_account.to_account_info(),
                    to: ctx.accounts.treasury.to_account_info(),
                    authority: ctx.accounts.player.to_account_info(),
                },
            ),
            battle.stake_amount,
        )?;

        Ok(())
    }

    pub fn create_match(
        ctx: Context<CreateMatch>,
        stake_amount: u64,
        game_id: String,
    ) -> Result<()> {
        let match_account = &mut ctx.accounts.match_account;
        match_account.player1 = ctx.accounts.player.key();
        match_account.player2 = Pubkey::default();
        match_account.stake_amount = stake_amount;
        match_account.tolerance = 100_000_000; // 0.1 SOL in lamports
        match_account.game_id = game_id;
        match_account.status = MatchStatus::Pending;
        match_account.created_at = Clock::get()?.unix_timestamp;

        // Transfer stake to treasury
        token::transfer(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.player_token_account.to_account_info(),
                    to: ctx.accounts.treasury.to_account_info(),
                    authority: ctx.accounts.player.to_account_info(),
                },
            ),
            stake_amount,
        )?;

        Ok(())
    }

    pub fn join_match(ctx: Context<JoinMatch>) -> Result<()> {
        let match_account = &mut ctx.accounts.match_account;
        require!(match_account.status == MatchStatus::Pending, ErrorCode::MatchNotPending);
        
        match_account.player2 = ctx.accounts.player.key();
        match_account.status = MatchStatus::Active;

        // Transfer stake to treasury
        token::transfer(
            CpiContext::new(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.player_token_account.to_account_info(),
                    to: ctx.accounts.treasury.to_account_info(),
                    authority: ctx.accounts.player.to_account_info(),
                },
            ),
            match_account.stake_amount,
        )?;

        Ok(())
    }

    pub fn play_round(ctx: Context<PlayRound>) -> Result<()> {
        let battle = &mut ctx.accounts.battle;
        require!(battle.status == BattleStatus::Active, ErrorCode::BattleNotActive);
        require!(battle.current_round < 10, ErrorCode::BattleFinished);
        require!(battle.mode == ArenaMode::Luck, ErrorCode::WrongArenaMode);

        // Request randomness from Switchboard VRF
        let vrf = &mut ctx.accounts.vrf;
        let random_result = vrf.get_result()?; // This is a placeholder. Use actual Switchboard VRF API.
        let winner_idx = (random_result % 2) as usize;
        let winner = battle.players[winner_idx];

        battle.round_results[battle.current_round as usize] = winner;
        battle.player_wins[winner_idx] += 1;
        battle.current_round += 1;

        // Early win: first to 6
        if battle.player_wins[winner_idx] == 6 {
            battle.overall_winner = winner;
            battle.status = BattleStatus::Finished;
        }

        // Sudden death: 10 rounds played, 5-5 tie
        if battle.current_round == 10 && battle.player_wins[0] == 5 && battle.player_wins[1] == 5 {
            battle.sudden_death_triggered = true;
        }

        Ok(())
    }

    pub fn finalize_battle(ctx: Context<FinalizeBattle>) -> Result<()> {
        let battle = &mut ctx.accounts.battle;
        // If sudden death triggered and not resolved, resolve it
        if battle.sudden_death_triggered && battle.status != BattleStatus::Finished {
            if battle.mode == ArenaMode::Luck {
                // Luck sudden death
                let vrf = &mut ctx.accounts.vrf;
                let random_result = vrf.get_result()?;
                let winner_idx = (random_result % 2) as usize;
                battle.round_results[10] = if winner_idx == 0 { RoundResult::Player0Win } else { RoundResult::Player1Win };
                battle.overall_winner = battle.players[winner_idx];
                battle.status = BattleStatus::Finished;
            } else {
                // Skill sudden death: must be resolved via resolve_round_skill
                // Do nothing here, expect frontend to call resolve_round_skill until not Draw
            }
        }
        require!(battle.status == BattleStatus::Finished, ErrorCode::BattleNotFinished);
        let total_stake = battle.stake_amount * 2;
        // Transfer winnings to winner
        token::transfer(
            CpiContext::new_with_signer(
                ctx.accounts.token_program.to_account_info(),
                Transfer {
                    from: ctx.accounts.treasury.to_account_info(),
                    to: ctx.accounts.winner_token_account.to_account_info(),
                    authority: ctx.accounts.treasury.to_account_info(),
                },
                &[&[
                    b"treasury",
                    battle.key().as_ref(),
                    &[ctx.bumps.treasury],
                ]],
            ),
            total_stake,
        )?;

        // Update leaderboard for both players
        let leaderboard = &mut ctx.accounts.leaderboard;
        for i in 0..2 {
            if battle.overall_winner == battle.players[i] {
                leaderboard.add_win(battle.players[i]);
                leaderboard.add_loss(battle.players[1-i]);
            }
        }
        Ok(())
    }

    pub fn mint_nft(ctx: Context<MintNft>, is_winner: bool) -> Result<()> {
        let mint = &ctx.accounts.nft_mint;
        let token_account = &ctx.accounts.nft_token_account;
        let token_program = &ctx.accounts.token_program;
        let authority = &ctx.accounts.player;

        // Mint 1 NFT to the winner/loser
        mint_to(
            CpiContext::new(
                token_program.to_account_info(),
                anchor_spl::token::MintTo {
                    mint: mint.to_account_info(),
                    to: token_account.to_account_info(),
                    authority: authority.to_account_info(),
                },
            ),
            1,
        )?;

        // Optionally, add Metaplex metadata CPI here
        Ok(())
    }

    // Tournament functions
    pub fn create_tournament(
        ctx: Context<tournament::CreateTournament>,
        code: String,
        name: String,
        game_type: String,
        entry_fee: u64,
        max_participants: u8,
    ) -> Result<()> {
        tournament::create_tournament(ctx, code, name, game_type, entry_fee, max_participants)
    }

    pub fn join_tournament(ctx: Context<tournament::JoinTournament>) -> Result<()> {
        tournament::join_tournament(ctx)
    }

    pub fn start_tournament(ctx: Context<tournament::StartTournament>) -> Result<()> {
        tournament::start_tournament(ctx)
    }

    pub fn report_group_game(
        ctx: Context<tournament::ReportGroupGame>,
        group_id: u8,
        game_index: u8,
        result: tournament::GameResult,
    ) -> Result<()> {
        tournament::report_group_game(ctx, group_id, game_index, result)
    }

    pub fn report_knockout_match(
        ctx: Context<tournament::ReportKnockoutMatch>,
        match_index: u8,
        winner: Pubkey,
    ) -> Result<()> {
        tournament::report_knockout_match(ctx, match_index, winner)
    }

    pub fn resolve_sudden_death(
        ctx: Context<tournament::ResolveSuddenDeath>,
        winner: Pubkey,
    ) -> Result<()> {
        tournament::resolve_sudden_death(ctx, winner)
    }

    pub fn complete_tournament(
        ctx: Context<tournament::CompleteTournament>,
        winner: Pubkey,
    ) -> Result<()> {
        tournament::complete_tournament(ctx, winner)
    }
}

#[account]
#[derive(InitSpace)]
pub struct LeaderboardAccount {
    pub wins: Vec<(Pubkey, u32)>,
    pub losses: Vec<(Pubkey, u32)>,
}

impl LeaderboardAccount {
    pub fn add_win(&mut self, player: Pubkey) {
        for (key, count) in self.wins.iter_mut() {
            if *key == player {
                *count += 1;
                return;
            }
        }
        self.wins.push((player, 1));
    }
    pub fn add_loss(&mut self, player: Pubkey) {
        for (key, count) in self.losses.iter_mut() {
            if *key == player {
                *count += 1;
                return;
            }
        }
        self.losses.push((player, 1));
    }
}

#[derive(Accounts)]
pub struct MintNft<'info> {
    #[account(mut)]
    pub battle: Account<'info, BattleAccount>,
    #[account(mut)]
    pub player: Signer<'info>,
    #[account(mut)]
    pub nft_mint: Account<'info, Mint>,
    #[account(mut)]
    pub nft_token_account: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    // Add more accounts for Metaplex metadata if needed
}

#[derive(Accounts)]
pub struct CreateBattle<'info> {
    #[account(
        init,
        payer = player,
        space = 8 + BattleAccount::INIT_SPACE,
        seeds = [b"battle", player.key().as_ref()],
        bump
    )]
    pub battle: Account<'info, BattleAccount>,
    
    #[account(
        init,
        payer = player,
        token::mint = mint,
        token::authority = treasury,
        seeds = [b"treasury", battle.key().as_ref()],
        bump
    )]
    pub treasury: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub player: Signer<'info>,
    
    #[account(mut)]
    pub player_token_account: Account<'info, TokenAccount>,
    
    pub mint: Account<'info, anchor_spl::token::Mint>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct JoinBattle<'info> {
    #[account(mut)]
    pub battle: Account<'info, BattleAccount>,
    
    #[account(mut)]
    pub treasury: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub player: Signer<'info>,
    
    #[account(mut)]
    pub player_token_account: Account<'info, TokenAccount>,
    
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct PlayRound<'info> {
    #[account(mut)]
    pub battle: Account<'info, BattleAccount>,
    
    pub player: Signer<'info>,

    #[account(mut)]
    pub vrf: Account<'info, VrfAccount>,
    // Add Switchboard required accounts here
}

#[derive(Accounts)]
pub struct FinalizeBattle<'info> {
    #[account(mut)]
    pub battle: Account<'info, BattleAccount>,
    #[account(
        mut,
        seeds = [b"treasury", battle.key().as_ref()],
        bump
    )]
    pub treasury: Account<'info, TokenAccount>,
    #[account(mut)]
    pub winner_token_account: Account<'info, TokenAccount>,
    pub token_program: Program<'info, Token>,
    #[account(mut, seeds = [b"leaderboard"], bump)]
    pub leaderboard: Account<'info, LeaderboardAccount>,
}

#[account]
#[derive(InitSpace)]
pub struct BattleAccount {
    pub players: [Pubkey; 2],
    pub chosen_coins: [Pubkey; 2],
    pub stake_amount: u64,
    pub current_round: u8,
    pub mode: ArenaMode,
    pub player_wins: [u8; 2],
    pub round_results: [RoundResult; 11], // Max for Luck mode
    pub sudden_death_triggered: bool,
    pub overall_winner: Pubkey,
    // RPS commit-reveal storage
    pub rps_commits: [[u8; 32]; 7], // 5 normal + up to 2 sudden death
    pub rps_reveals: [[Option<RpsMove>; 2]; 7], // [round][player]
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq, InitSpace)]
pub enum ArenaMode {
    Skill,
    Luck,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq, InitSpace)]
pub enum RpsMove {
    Rock,
    Paper,
    Scissors,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq, InitSpace)]
pub enum RoundResult {
    None,
    Player0Win,
    Player1Win,
    Draw,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq, InitSpace)]
pub enum ArenaMode {
    Skill,
    Luck,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq, InitSpace)]
pub enum BattleStatus {
    Pending,
    Active,
    Finished,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq, InitSpace)]
pub enum MatchStatus {
    Pending,
    Active,
    Completed,
}

#[account]
#[derive(InitSpace)]
pub struct MatchAccount {
    pub player1: Pubkey,
    pub player2: Pubkey,
    pub stake_amount: u64,
    pub tolerance: u64, // ±0.1 SOL in lamports
    pub game_id: String,
    pub status: MatchStatus,
    pub created_at: i64,
}

#[derive(Accounts)]
pub struct CreateMatch<'info> {
    #[account(
        init,
        payer = player,
        space = 8 + MatchAccount::INIT_SPACE,
        seeds = [b"match", player.key().as_ref()],
        bump
    )]
    pub match_account: Account<'info, MatchAccount>,
    
    #[account(
        init,
        payer = player,
        token::mint = mint,
        token::authority = treasury,
        seeds = [b"treasury", match_account.key().as_ref()],
        bump
    )]
    pub treasury: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub player: Signer<'info>,
    
    #[account(mut)]
    pub player_token_account: Account<'info, TokenAccount>,
    
    pub mint: Account<'info, Mint>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct JoinMatch<'info> {
    #[account(
        mut,
        seeds = [b"match", match_account.player1.key().as_ref()],
        bump
    )]
    pub match_account: Account<'info, MatchAccount>,
    
    #[account(
        mut,
        seeds = [b"treasury", match_account.key().as_ref()],
        bump
    )]
    pub treasury: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub player: Signer<'info>,
    
    #[account(mut)]
    pub player_token_account: Account<'info, TokenAccount>,
    
    pub token_program: Program<'info, Token>,
}

#[error_code]
pub enum ErrorCode {
    #[msg("Battle is not in pending status")]
    BattleNotPending,
    #[msg("Battle is not active")]
    BattleNotActive,
    #[msg("Battle is already finished")]
    BattleFinished,
    #[msg("Battle is not finished yet")]
    BattleNotFinished,
    #[msg("Wrong arena mode for this instruction")]
    WrongArenaMode,
    #[msg("Invalid round index")]
    InvalidRoundIndex,
    #[msg("Commit and reveal do not match")]
    CommitRevealMismatch,
    #[msg("Reveal not complete for both players")]
    RevealNotComplete,
    #[msg("Sudden death not triggered")]
    SuddenDeathNotTriggered,
    #[msg("Match is not in pending status")]
    MatchNotPending,
}