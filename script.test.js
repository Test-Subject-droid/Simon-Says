/**
 * @jest-environment jsdom
 */

const fs = require('fs');
const path = require('path');

// Load HTML
const html = fs.readFileSync(path.resolve(__dirname, './index.html'), 'utf8');

describe('Simon Says Game', () => {
    let script;

    beforeEach(() => {
        // Reset DOM
        document.documentElement.innerHTML = html.toString();

        // Clear modules
        jest.resetModules();

        // Re-require script to reset state
        script = require('./script.js');
        script.resetGame();

        // Mock setTimeout
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    test('Initial game state is correct', () => {
        const state = script.getGameState();
        expect(state.started).toBe(false);
        expect(state.level).toBe(0);
        expect(state.gameSeq).toEqual([]);
        expect(state.userSeq).toEqual([]);
        expect(state.acceptingInput).toBe(false);
    });

    test('Game starts and sets state correctly on levelUp', () => {
        script.levelUp();

        const state = script.getGameState();
        expect(state.level).toBe(1);
        expect(state.gameSeq.length).toBe(1);
        expect(state.userSeq).toEqual([]);
        expect(state.acceptingInput).toBe(false);

        // Advance timers to finish flash animation
        jest.advanceTimersByTime(250);

        expect(script.getGameState().acceptingInput).toBe(true);
    });

    test('User input is rejected if game not started or not accepting input', () => {
        const btn = document.querySelector('.green');

        // Call btnPress bound to btn
        script.btnPress.call(btn);

        expect(script.getGameState().userSeq).toEqual([]);
    });

    test('User input is accepted when valid', () => {
        script.setGameState({ started: true, acceptingInput: true, gameSeq: ['green'], level: 1 });

        const btn = document.querySelector('.green');

        script.btnPress.call(btn);

        expect(script.getGameState().userSeq).toEqual(['green']);
    });

    test('Correct sequence progresses to next level', () => {
        script.setGameState({ started: true, acceptingInput: true, gameSeq: ['green'], level: 1 });
        const btn = document.querySelector('.green');

        // Click button
        script.btnPress.call(btn);

        // Input should be disabled immediately after completing sequence
        expect(script.getGameState().acceptingInput).toBe(false);

        // Fast forward 1000ms for levelUp to be called
        jest.advanceTimersByTime(1000);

        const state = script.getGameState();
        expect(state.level).toBe(2);
        expect(state.gameSeq.length).toBe(2);

        // Fast forward 250ms for flash animation
        jest.advanceTimersByTime(250);
        expect(script.getGameState().acceptingInput).toBe(true);
    });

    test('Incorrect sequence triggers game over and resets', () => {
        script.setGameState({ started: true, acceptingInput: true, gameSeq: ['green'], level: 1 });
        const btn = document.querySelector('.red'); // Incorrect button

        script.btnPress.call(btn);

        // Game should reset
        const state = script.getGameState();
        expect(state.started).toBe(false);
        expect(state.level).toBe(0);
        expect(state.gameSeq).toEqual([]);
        expect(state.userSeq).toEqual([]);
        expect(state.acceptingInput).toBe(false);

        const h2 = document.querySelector('h2');
        expect(h2.innerHTML).toContain('Game Over! Your Score was <b>1</b>');
    });
});
