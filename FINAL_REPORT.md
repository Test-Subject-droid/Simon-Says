# Simon Says Game - Final Report

## 1. Executive Summary
A comprehensive review of the Simon Says Game repository has been completed. The core logic was largely functional but possessed critical flaws in input handling, state management, and accessibility. The primary bugs allowed rapid user input to break the game state, which has now been resolved by introducing an `acceptingInput` locking mechanism. Minor DOM inefficiencies and implicit global variable declarations have also been corrected. Finally, automated testing using Jest was introduced to provide future regression protection.

## 2. Architecture Overview
The application follows a simple, monolithic frontend architecture relying on Vanilla JavaScript, CSS, and HTML.
- `index.html`: Houses the DOM structure, containing a title, status heading (`<h2>`), and a 2x2 grid of colored buttons.
- `style.css`: Provides layout and styling, utilizing basic flexbox for centering and transitions.
- `script.js`: Handles game state and logic.
    - **Game State**: Maintains sequence memory (`gameSeq`, `userSeq`), current level (`level`), and initialization status (`started`).
    - **Sequence Generation**: Handled by `levelUp()`, which selects a random button and pushes it to `gameSeq`.
    - **User Input**: Button clicks trigger `btnPress()`, which registers the move and evaluates correctness via `checkAns()`.
    - **Validation**: Compares `userSeq` array with `gameSeq` array to determine if the pattern matches.
    - **Game Over/Restart**: Resets state variables and flashes the background red when an incorrect sequence is inputted.

## 3. Critical Bugs
- **Bug 1: Unrestricted Rapid Input**
  - **Severity**: High
  - **File**: `script.js`
  - **Function**: `btnPress`, `levelUp`, `checkAns`
  - **Root Cause**: The application accepted user input continuously, even during the interval between a successful pattern completion and the beginning of the next level's animation.
  - **Reproduction**: Successfully match the sequence, then rapidly spam-click a button before the next sequence flashes. The extraneous clicks are counted as the first moves of the *next* level, causing immediate failures or broken state.
  - **Fix Applied**: Introduced an `acceptingInput` boolean variable. Set to `false` during level transitions and animations, and `true` when the sequence is ready to be inputted by the user. Added `if (!started || !acceptingInput) return;` to `btnPress()`.

- **Bug 2: Input Prior to Game Start**
  - **Severity**: Medium
  - **File**: `script.js`
  - **Function**: `btnPress`
  - **Root Cause**: Event listeners on the buttons fired regardless of the `started` state.
  - **Reproduction**: Before pressing any key to start the game, click one of the colored buttons. A "Game Over" screen will erroneously trigger despite the game never having started.
  - **Fix Applied**: The `if (!started || !acceptingInput) return;` check in `btnPress` correctly resolves this.

## 4. Logic Bugs
- **Bug 3: Implicit Global Variables**
  - **Severity**: Low
  - **File**: `script.js`
  - **Function**: `btnPress`, `for...of` loop
  - **Root Cause**: Variable `userColor` inside `btnPress()` and `btn` in the `for...of` loop were not declared with `let`, `const`, or `var`.
  - **Reproduction**: Execute code in strict mode or run linters.
  - **Fix Applied**: Declared them using `let`.

## 5. Performance Issues
- **Issue: Repeated DOM Querying**
  - **Severity**: Low
  - **File**: `script.js`
  - **Function**: `checkAns`
  - **Details**: `document.querySelector('body')` was called twice every time the game ended to animate the background color.
  - **Optimization**: Cached `document.querySelector('body')` in a global `body` variable to prevent repeated DOM traversals.

## 6. Code Quality Issues
- The `btnPress` handler relied on `this` context for the clicked button, which is standard, but the `event` object approach is generally safer when maintaining arrow-function compatibility in future refactors. (Left as `this` for minimal structural changes).
- Missing test coverage. (Resolved by adding `script.test.js`).

## 7. Security Issues
- No immediate security vulnerabilities detected. Standard static site architecture without user authentication or API calls.

## 8. Fixes Applied
- Added `acceptingInput` flag to control input flow.
- Added accessibility improvements (`role="button"`, `tabindex="0"`) to `index.html`.
- Updated `.btn` sizes in `style.css` to `vw` units for mobile responsiveness.
- Created unit tests (`script.test.js`) validating game behavior.
- Added `.gitignore` to prevent tracking of `node_modules/`.

## 9. Recommended Refactors
- **Componentization**: Abstract the application logic into a class (e.g., `class SimonGame`) to encapsulate state and avoid global namespace pollution.
- **Constant Variables**: Extract `250` (flash duration) and `1000` (level up delay) into constant variables (e.g., `const FLASH_DURATION = 250;`).
- **Semantic HTML**: Refactor the `<div class="btn">` elements into `<button class="btn">` elements for built-in accessibility handling.

## 10. Future Improvements
- **High Score Tracking**: Use `localStorage` to save and display the highest round achieved.
- **Sound Effects**: Implement Web Audio API or `<audio>` elements for different pitches corresponding to each color and error sounds.
- **Difficulty Scaling**: Gradually reduce the timeout/flash delay as the level increases to heighten difficulty.
