use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount, Transfer};
use std::collections::HashMap;

// Add these structs and enums at the top of the file
#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq, InitSpace)]
pub enum TournamentStatus {
    Waiting,
    GroupStage,
    KnockoutStage,
    Completed,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq, InitSpace)]
pub enum GameResult {
    Win,
    Loss,
    Draw,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq, InitSpace)]
pub struct GameRecord {
    pub player1: Pubkey,
    pub player2: Pubkey,
    pub result: GameResult,
    pub completed: bool,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq, InitSpace)]
pub struct Group {
    pub id: u8,
    pub participants: Vec<Pubkey>,
    pub games: Vec<GameRecord>,
    pub points: Vec<u32>, // Points for each participant (same index)
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq, InitSpace)]
pub struct KnockoutMatch {
    pub player1: Pubkey,
    pub player2: Pubkey,
    pub winner: Pubkey,
    pub completed: bool,
    pub round: u8, // 0 = final, 1 = semi-final, etc.
}

#[account]
#[derive(InitSpace)]
pub struct Tournament {
    pub owner: Pubkey,
    pub code: String,
    pub name: String,
    pub game_type: String,
    pub entry_fee: u64,
    pub participants: Vec<Pubkey>,
    pub max_participants: u8,
    pub status: TournamentStatus,
    pub prize_pool: u64,
    pub start_time: i64,
    pub end_time: i64,
    pub bump: u8,
    // Group stage fields
    pub groups: Vec<Group>,
    pub group_size: u8,
    // Knockout stage fields
    pub knockout_matches: Vec<KnockoutMatch>,
    pub winner: Pubkey,
    // Sudden death fields
    pub sudden_death_required: bool,
    pub sudden_death_participants: Vec<Pubkey>,
}

// Add new context structs for the new instructions
#[derive(Accounts)]
#[instruction(code: String, name: String, game_type: String, entry_fee: u64, max_participants: u8)]
pub struct CreateTournament<'info> {
    #[account(
        init,
        payer = owner,
        space = 8 + Tournament::INIT_SPACE + code.len() + name.len() + game_type.len() + 32 * max_participants as usize,
        seeds = [b"tournament", code.as_bytes()],
        bump
    )]
    pub tournament: Account<'info, Tournament>,
    
    #[account(mut)]
    pub owner: Signer<'info>,
    
    #[account(
        init,
        payer = owner,
        token::mint = mint,
        token::authority = treasury,
        seeds = [b"treasury", tournament.key().as_ref()],
        bump
    )]
    pub treasury: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub owner_token_account: Account<'info, TokenAccount>,
    
    pub mint: Account<'info, Mint>,
    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct JoinTournament<'info> {
    #[account(
        mut,
        seeds = [b"tournament", tournament.code.as_bytes()],
        bump = tournament.bump
    )]
    pub tournament: Account<'info, Tournament>,
    
    #[account(
        mut,
        seeds = [b"treasury", tournament.key().as_ref()],
        bump
    )]
    pub treasury: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub participant: Signer<'info>,
    
    #[account(mut)]
    pub participant_token_account: Account<'info, TokenAccount>,
    
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct StartTournament<'info> {
    #[account(
        mut,
        seeds = [b"tournament", tournament.code.as_bytes()],
        bump = tournament.bump
    )]
    pub tournament: Account<'info, Tournament>,
    
    #[account(mut)]
    pub owner: Signer<'info>,
}

#[derive(Accounts)]
pub struct CompleteTournament<'info> {
    #[account(
        mut,
        seeds = [b"tournament", tournament.code.as_bytes()],
        bump = tournament.bump
    )]
    pub tournament: Account<'info, Tournament>,
    
    #[account(
        mut,
        seeds = [b"treasury", tournament.key().as_ref()],
        bump
    )]
    pub treasury: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub winner_token_account: Account<'info, TokenAccount>,
    
    #[account(mut)]
    pub owner: Signer<'info>,
    
    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct ReportGroupGame<'info> {
    #[account(
        mut,
        seeds = [b"tournament", tournament.code.as_bytes()],
        bump = tournament.bump
    )]
    pub tournament: Account<'info, Tournament>,
    
    #[account(mut)]
    pub reporter: Signer<'info>,
}

#[derive(Accounts)]
pub struct ReportKnockoutMatch<'info> {
    #[account(
        mut,
        seeds = [b"tournament", tournament.code.as_bytes()],
        bump = tournament.bump
    )]
    pub tournament: Account<'info, Tournament>,
    
    #[account(mut)]
    pub reporter: Signer<'info>,
}

#[derive(Accounts)]
pub struct ResolveSuddenDeath<'info> {
    #[account(
        mut,
        seeds = [b"tournament", tournament.code.as_bytes()],
        bump = tournament.bump
    )]
    pub tournament: Account<'info, Tournament>,
    
    #[account(mut)]
    pub owner: Signer<'info>,
}

// Helper function to start group stage
fn start_group_stage(tournament: &mut Account<Tournament>) -> Result<()> {
    require!(
        tournament.status == TournamentStatus::Waiting,
        ErrorCode::TournamentNotWaiting
    );
    
    require!(
        tournament.participants.len() >= 2,
        ErrorCode::NotEnoughParticipants
    );
    
    // Determine group size (aim for 4 players per group, minimum 2)
    let num_participants = tournament.participants.len();
    let group_size = if num_participants <= 4 {
        num_participants as u8
    } else if num_participants <= 8 {
        4
    } else {
        // For larger tournaments, we'll create groups of 4 with some smaller groups if needed
        4
    };
    
    tournament.group_size = group_size;
    
    // Create groups and randomly assign participants
    let mut participants_copy = tournament.participants.clone();
    // For simplicity in this implementation, we'll shuffle using a basic method
    // In a real implementation, you'd want to use on-chain randomness
    for i in 0..participants_copy.len() {
        let j = i + (participants_copy.len() - i) / 2; // Simple shuffle
        participants_copy.swap(i, j % participants_copy.len());
    }
    
    let mut group_id = 0;
    let mut i = 0;
    
    while i < participants_copy.len() {
        let remaining = participants_copy.len() - i;
        let current_group_size = if remaining >= group_size as usize {
            group_size as usize
        } else {
            remaining
        };
        
        let mut group_participants = Vec::new();
        let mut points = Vec::new();
        
        for j in 0..current_group_size {
            group_participants.push(participants_copy[i + j]);
            points.push(0);
        }
        
        // Create games for the group (round-robin)
        let mut games = Vec::new();
        for p1 in 0..group_participants.len() {
            for p2 in (p1 + 1)..group_participants.len() {
                games.push(GameRecord {
                    player1: group_participants[p1],
                    player2: group_participants[p2],
                    result: GameResult::Draw, // Default to draw until played
                    completed: false,
                });
            }
        }
        
        tournament.groups.push(Group {
            id: group_id,
            participants: group_participants,
            games,
            points,
        });
        
        group_id += 1;
        i += current_group_size;
    }
    
    tournament.status = TournamentStatus::GroupStage;
    let clock = Clock::get()?;
    tournament.start_time = clock.unix_timestamp;
    
    Ok(())
}

// Helper function to advance from group stage to knockout stage
fn advance_to_knockout_stage(tournament: &mut Account<Tournament>) -> Result<()> {
    require!(
        tournament.status == TournamentStatus::GroupStage,
        ErrorCode::TournamentNotGroupStage
    );
    
    // Check if all group games are completed
    for group in &tournament.groups {
        for game in &group.games {
            if !game.completed {
                return err!(ErrorCode::GroupGamesNotCompleted);
            }
        }
    }
    
    // Calculate points and determine top 2 from each group
    let mut qualifiers = Vec::new();
    let mut all_second_places = Vec::new();
    
    for group in &tournament.groups {
        // Update points based on game results
        let mut points_map: HashMap<Pubkey, u32> = HashMap::new();
        
        // Initialize points
        for participant in &group.participants {
            points_map.insert(*participant, 0);
        }
        
        // Update points based on game results
        for game in &group.games {
            match game.result {
                GameResult::Win => {
                    *points_map.get_mut(&game.player1).unwrap() += 3;
                }
                GameResult::Loss => {
                    *points_map.get_mut(&game.player2).unwrap() += 3;
                }
                GameResult::Draw => {
                    *points_map.get_mut(&game.player1).unwrap() += 1;
                    *points_map.get_mut(&game.player2).unwrap() += 1;
                }
            }
        }
        
        // Sort participants by points (descending), then by pubkey for tie-breaking
        let mut sorted_participants: Vec<(Pubkey, u32)> = points_map.into_iter().collect();
        sorted_participants.sort_by(|a, b| {
            b.1.cmp(&a.1).then_with(|| a.0.to_bytes().cmp(&b.0.to_bytes()))
        });
        
        // Add top 2 to qualifiers
        if !sorted_participants.is_empty() {
            qualifiers.push(sorted_participants[0].0);
        }
        if sorted_participants.len() > 1 {
            qualifiers.push(sorted_participants[1].0);
            all_second_places.push(sorted_participants[1].clone());
        }
    }
    
    // Check for tie at 2nd place across all groups
    if !all_second_places.is_empty() {
        // Sort by points to find highest second place score
        all_second_places.sort_by(|a, b| b.1.cmp(&a.1));
        let highest_second_points = all_second_places[0].1;
        
        // Find all players with that score
        let tied_second_places: Vec<(Pubkey, u32)> = all_second_places
            .into_iter()
            .filter(|(_, points)| *points == highest_second_points)
            .collect();
        
        // If more than one player has the highest second place score, we need sudden death
        if tied_second_places.len() > 1 {
            tournament.sudden_death_required = true;
            tournament.sudden_death_participants = tied_second_places
                .into_iter()
                .map(|(pubkey, _)| pubkey)
                .collect();
        }
    }
    
    // Handle sudden death if required
    if tournament.sudden_death_required {
        // This would be handled by a separate instruction in a real implementation
        // For now, we'll just proceed to knockout with qualifiers
        // In a real implementation, you'd want to resolve the sudden death first
    }
    
    // Create knockout bracket
    // For simplicity, we'll create a simple bracket structure
    // In a real implementation, you might want a more sophisticated bracket
    
    // Sort qualifiers into pairs for matches
    let mut i = 0;
    let mut round = 0;
    
    while i < qualifiers.len() {
        if i + 1 < qualifiers.len() {
            tournament.knockout_matches.push(KnockoutMatch {
                player1: qualifiers[i],
                player2: qualifiers[i + 1],
                winner: Pubkey::default(),
                completed: false,
                round,
            });
        } else {
            // Odd number of qualifiers - this player gets a bye
            tournament.knockout_matches.push(KnockoutMatch {
                player1: qualifiers[i],
                player2: Pubkey::default(), // Bye
                winner: qualifiers[i], // Winner is automatically the player
                completed: true, // Mark as completed since it's a bye
                round,
            });
        }
        i += 2;
    }
    
    tournament.status = TournamentStatus::KnockoutStage;
    Ok(())
}

// Tournament program implementation
pub fn create_tournament(
    ctx: Context<CreateTournament>,
    code: String,
    name: String,
    game_type: String,
    entry_fee: u64,
    max_participants: u8,
) -> Result<()> {
    let tournament = &mut ctx.accounts.tournament;
    let clock = Clock::get()?;
    
    tournament.owner = ctx.accounts.owner.key();
    tournament.code = code;
    tournament.name = name;
    tournament.game_type = game_type;
    tournament.entry_fee = entry_fee;
    tournament.participants = vec![ctx.accounts.owner.key()];
    tournament.max_participants = max_participants;
    tournament.status = TournamentStatus::Waiting;
    tournament.prize_pool = entry_fee;
    tournament.start_time = clock.unix_timestamp + 3600; // Start in 1 hour
    tournament.end_time = tournament.start_time + 7200; // End 2 hours after start
    tournament.bump = ctx.bumps.tournament;
    tournament.groups = vec![];
    tournament.group_size = 0;
    tournament.knockout_matches = vec![];
    tournament.winner = Pubkey::default();
    tournament.sudden_death_required = false;
    tournament.sudden_death_participants = vec![];
    
    // Transfer entry fee to treasury
    token::transfer(
        CpiContext::new(
            ctx.accounts.token_program.to_account_info(),
            Transfer {
                from: ctx.accounts.owner_token_account.to_account_info(),
                to: ctx.accounts.treasury.to_account_info(),
                authority: ctx.accounts.owner.to_account_info(),
            },
        ),
        entry_fee,
    )?;
    
    Ok(())
}

pub fn join_tournament(ctx: Context<JoinTournament>) -> Result<()> {
    let tournament = &mut ctx.accounts.tournament;
    
    require!(
        tournament.status == TournamentStatus::Waiting,
        ErrorCode::TournamentNotWaiting
    );
    
    require!(
        tournament.participants.len() < tournament.max_participants as usize,
        ErrorCode::TournamentFull
    );
    
    // Check if participant is already in the tournament
    for participant in &tournament.participants {
        require!(
            *participant != ctx.accounts.participant.key(),
            ErrorCode::AlreadyJoined
        );
    }
    
    // Add participant to tournament
    tournament.participants.push(ctx.accounts.participant.key());
    tournament.prize_pool += tournament.entry_fee;
    
    // Transfer entry fee to treasury
    token::transfer(
        CpiContext::new(
            ctx.accounts.token_program.to_account_info(),
            Transfer {
                from: ctx.accounts.participant_token_account.to_account_info(),
                to: ctx.accounts.treasury.to_account_info(),
                authority: ctx.accounts.participant.to_account_info(),
            },
        ),
        tournament.entry_fee,
    )?;
    
    // If tournament is full, automatically start group stage
    if tournament.participants.len() == tournament.max_participants as usize {
        start_group_stage(tournament)?;
    }
    
    Ok(())
}

pub fn start_tournament(ctx: Context<StartTournament>) -> Result<()> {
    let tournament = &mut ctx.accounts.tournament;
    
    require!(
        tournament.owner == ctx.accounts.owner.key(),
        ErrorCode::NotTournamentOwner
    );
    
    require!(
        tournament.status == TournamentStatus::Waiting,
        ErrorCode::TournamentNotWaiting
    );
    
    require!(
        tournament.participants.len() >= 2,
        ErrorCode::NotEnoughParticipants
    );
    
    start_group_stage(tournament)?;
    
    Ok(())
}

pub fn report_group_game(
    ctx: Context<ReportGroupGame>,
    group_id: u8,
    game_index: u8,
    result: GameResult,
) -> Result<()> {
    let tournament = &mut ctx.accounts.tournament;
    let reporter = &ctx.accounts.reporter;
    
    require!(
        tournament.status == TournamentStatus::GroupStage,
        ErrorCode::TournamentNotGroupStage
    );
    
    // Find the group
    let group = tournament
        .groups
        .iter_mut()
        .find(|g| g.id == group_id)
        .ok_or(ErrorCode::GroupNotFound)?;
    
    // Check if game index is valid
    if game_index as usize >= group.games.len() {
        return err!(ErrorCode::GameNotFound);
    }
    
    // Check if game is already completed
    if group.games[game_index as usize].completed {
        return err!(ErrorCode::GameAlreadyCompleted);
    }
    
    // Update game result
    group.games[game_index as usize].result = result;
    group.games[game_index as usize].completed = true;
    
    // Check if all games in this group are completed
    let all_games_completed = group.games.iter().all(|game| game.completed);
    
    // If all games in all groups are completed, advance to knockout stage
    let all_groups_completed = tournament
        .groups
        .iter()
        .all(|g| g.games.iter().all(|game| game.completed));
    
    if all_groups_completed {
        advance_to_knockout_stage(tournament)?;
    }
    
    Ok(())
}

pub fn report_knockout_match(
    ctx: Context<ReportKnockoutMatch>,
    match_index: u8,
    winner: Pubkey,
) -> Result<()> {
    let tournament = &mut ctx.accounts.tournament;
    let reporter = &ctx.accounts.reporter;
    
    require!(
        tournament.status == TournamentStatus::KnockoutStage,
        ErrorCode::TournamentNotKnockoutStage
    );
    
    // Check if match index is valid
    if match_index as usize >= tournament.knockout_matches.len() {
        return err!(ErrorCode::MatchNotFound);
    }
    
    let knockout_match = &mut tournament.knockout_matches[match_index as usize];
    
    // Check if match is already completed
    if knockout_match.completed {
        return err!(ErrorCode::MatchAlreadyCompleted);
    }
    
    // Verify winner is one of the players
    if winner != knockout_match.player1 && winner != knockout_match.player2 {
        return err!(ErrorCode::InvalidWinner);
    }
    
    // Special case: if player2 is default (bye), winner must be player1
    if knockout_match.player2 == Pubkey::default() {
        require!(
            winner == knockout_match.player1,
            ErrorCode::InvalidWinner
        );
    }
    
    // Update match
    knockout_match.winner = winner;
    knockout_match.completed = true;
    
    // Check if this is the final match
    let is_final = knockout_match.round == 0;
    
    // If this is the final match, complete the tournament
    if is_final {
        tournament.status = TournamentStatus::Completed;
        tournament.winner = winner;
        tournament.end_time = Clock::get()?.unix_timestamp;
    }
    
    Ok(())
}

pub fn resolve_sudden_death(
    ctx: Context<ResolveSuddenDeath>,
    winner: Pubkey,
) -> Result<()> {
    let tournament = &mut ctx.accounts.tournament;
    
    require!(
        tournament.owner == ctx.accounts.owner.key(),
        ErrorCode::NotTournamentOwner
    );
    
    require!(
        tournament.sudden_death_required,
        ErrorCode::SuddenDeathNotRequired
    );
    
    // Verify winner is one of the sudden death participants
    let is_valid_winner = tournament
        .sudden_death_participants
        .iter()
        .any(|&participant| participant == winner);
    
    require!(is_valid_winner, ErrorCode::InvalidWinner);
    
    // Remove the sudden death requirement
    tournament.sudden_death_required = false;
    tournament.sudden_death_participants.clear();
    
    Ok(())
}

pub fn complete_tournament(
    ctx: Context<CompleteTournament>,
    winner: Pubkey,
) -> Result<()> {
    let tournament = &mut ctx.accounts.tournament;
    
    require!(
        tournament.owner == ctx.accounts.owner.key(),
        ErrorCode::NotTournamentOwner
    );
    
    require!(
        tournament.status == TournamentStatus::Completed,
        ErrorCode::TournamentNotCompleted
    );
    
    // Verify the winner matches the tournament winner
    require!(
        tournament.winner == winner,
        ErrorCode::WinnerMismatch
    );
    
    // Transfer prize pool to winner (minus owner fee)
    let owner_fee = tournament.prize_pool / 20; // 5% fee for owner
    let winner_prize = tournament.prize_pool - owner_fee;
    
    // Transfer to winner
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
                tournament.key().as_ref(),
                &[ctx.bumps.treasury],
            ]],
        ),
        winner_prize,
    )?;
    
    // Transfer owner fee
    token::transfer(
        CpiContext::new_with_signer(
            ctx.accounts.token_program.to_account_info(),
            Transfer {
                from: ctx.accounts.treasury.to_account_info(),
                to: ctx.accounts.owner.to_account_info(),
                authority: ctx.accounts.treasury.to_account_info(),
            },
            &[&[
                b"treasury",
                tournament.key().as_ref(),
                &[ctx.bumps.treasury],
            ]],
        ),
        owner_fee,
    )?;
    
    Ok(())
}

#[error_code]
pub enum ErrorCode {
    #[msg("Tournament is not in waiting status")]
    TournamentNotWaiting,
    #[msg("Tournament is not in group stage")]
    TournamentNotGroupStage,
    #[msg("Tournament is not in knockout stage")]
    TournamentNotKnockoutStage,
    #[msg("Tournament is not completed")]
    TournamentNotCompleted,
    #[msg("Tournament is full")]
    TournamentFull,
    #[msg("Participant already joined")]
    AlreadyJoined,
    #[msg("Not tournament owner")]
    NotTournamentOwner,
    #[msg("Not enough participants")]
    NotEnoughParticipants,
    #[msg("Winner is not a participant")]
    WinnerNotParticipant,
    #[msg("Group games not completed")]
    GroupGamesNotCompleted,
    #[msg("Group not found")]
    GroupNotFound,
    #[msg("Game not found")]
    GameNotFound,
    #[msg("Game already completed")]
    GameAlreadyCompleted,
    #[msg("Match not found")]
    MatchNotFound,
    #[msg("Match already completed")]
    MatchAlreadyCompleted,
    #[msg("Invalid winner")]
    InvalidWinner,
    #[msg("Winner mismatch")]
    WinnerMismatch,
    #[msg("Sudden death not required")]
    SuddenDeathNotRequired,
}