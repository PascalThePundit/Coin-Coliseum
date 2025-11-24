# Tournament System Documentation

## Overview
The tournament system implements a multi-stage competition with group stages followed by a knockout bracket. Players stake tokens to enter, and the winner receives all pooled tokens.

## Tournament Stages

### 1. Creation
- User specifies stake amount and maximum number of competitors
- System generates a unique tournament code
- Creator automatically joins and pays entry fee
- Tournament status: `Waiting`

### 2. Joining
- Other players can join until max participants is reached
- Each player pays the entry fee in tokens
- When tournament is full, it automatically starts the group stage
- Tournament status: `GroupStage`

### 3. Group Stage
- Participants are randomly assigned to groups
- Each group plays a round-robin tournament (everyone plays everyone)
- Games are reported with results (Win/Loss/Draw)
- Points system: Win = 3 points, Draw = 1 point, Loss = 0 points
- Top 2 players from each group advance to knockout stage

### 4. Sudden Death (if needed)
- If there's a tie for 2nd place in any group, a sudden death match is required
- System identifies tied players
- Tournament owner resolves the sudden death match

### 5. Knockout Stage
- Single-elimination bracket with top qualifiers from groups
- Matches are reported with winners
- Winner advances to the next round
- Final match determines tournament winner

### 6. Completion
- Tournament winner receives all pooled tokens (minus 5% owner fee)
- Tournament status: `Completed`

## Key Features

### Escrow System
- All player tokens are transferred to a treasury account
- Tokens are securely held until tournament completion
- Winner receives all tokens at the end

### Random Assignment
- Players are randomly assigned to groups for fair competition
- Group creation algorithm ensures balanced brackets

### Flexible Structure
- Supports various tournament sizes
- Automatically adjusts group sizes based on participant count
- Handles odd numbers of participants with bye rounds

## Instructions

### `create_tournament`
Creates a new tournament with specified parameters.

### `join_tournament`
Allows players to join an existing tournament.

### `start_tournament`
Manually starts a tournament (if not auto-started when full).

### `report_group_game`
Reports the result of a group stage game.

### `report_knockout_match`
Reports the winner of a knockout stage match.

### `resolve_sudden_death`
Resolves tie situations for 2nd place in groups.

### `complete_tournament`
Distributes prizes to the winner and completes the tournament.

## Data Structures

### Tournament
- `owner`: Tournament creator
- `code`: Unique identifier
- `name`: Tournament name
- `game_type`: Type of game played
- `entry_fee`: Stake amount per player
- `participants`: List of all players
- `max_participants`: Maximum player count
- `status`: Current tournament stage
- `prize_pool`: Total tokens in the pool
- `groups`: Group stage information
- `knockout_matches`: Knockout bracket matches
- `winner`: Tournament winner

### Group
- `id`: Group identifier
- `participants`: Players in the group
- `games`: All matches within the group
- `points`: Points for each player

### KnockoutMatch
- `player1`: First competitor
- `player2`: Second competitor
- `winner`: Match winner
- `completed`: Match status
- `round`: Knockout round (0 = final)