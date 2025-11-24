use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount, Transfer};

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

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq, InitSpace)]
pub enum MatchStatus {
    Pending,
    Active,
    Completed,
}

// Add these functions to the program implementation
// pub fn create_match(ctx: Context<CreateMatch>, stake_amount: u64, game_id: String) -> Result<()> {
//     let match_account = &mut ctx.accounts.match_account;
//     match_account.player1 = ctx.accounts.player.key();
//     match_account.player2 = Pubkey::default();
//     match_account.stake_amount = stake_amount;
//     match_account.tolerance = 100_000_000; // 0.1 SOL in lamports
//     match_account.game_id = game_id;
//     match_account.status = MatchStatus::Pending;
//     match_account.created_at = Clock::get()?.unix_timestamp;
//
//     // Transfer stake to treasury
//     token::transfer(
//         CpiContext::new(
//             ctx.accounts.token_program.to_account_info(),
//             Transfer {
//                 from: ctx.accounts.player_token_account.to_account_info(),
//                 to: ctx.accounts.treasury.to_account_info(),
//                 authority: ctx.accounts.player.to_account_info(),
//             },
//         ),
//         stake_amount,
//     )?;
//
//     Ok(())
// }
//
// pub fn join_match(ctx: Context<JoinMatch>) -> Result<()> {
//     let match_account = &mut ctx.accounts.match_account;
//     require!(match_account.status == MatchStatus::Pending, ErrorCode::MatchNotPending);
//     
//     match_account.player2 = ctx.accounts.player.key();
//     match_account.status = MatchStatus::Active;
//
//     // Transfer stake to treasury
//     token::transfer(
//         CpiContext::new(
//             ctx.accounts.token_program.to_account_info(),
//             Transfer {
//                 from: ctx.accounts.player_token_account.to_account_info(),
//                 to: ctx.accounts.treasury.to_account_info(),
//                 authority: ctx.accounts.player.to_account_info(),
//             },
//         ),
//         match_account.stake_amount,
//     )?;
//
//     Ok(())
// }