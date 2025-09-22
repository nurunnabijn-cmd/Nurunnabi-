/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- DOM Elements ---
const gridContainer = document.getElementById('grid') as HTMLDivElement;
const promptInput = document.getElementById('prompt-input') as HTMLTextAreaElement;
const generateBtn = document.getElementById('generate-btn') as HTMLButtonElement;
const addRowBtn = document.getElementById('add-row-btn') as HTMLButtonElement;
const addColBtn = document.getElementById('add-col-btn') as HTMLButtonElement;
const outputContent = document.getElementById('output-content') as HTMLPreElement;
const btnText = document.getElementById('btn-text') as HTMLSpanElement;
const btnLoader = document.getElementById('btn-loader') as HTMLSpanElement;

// --- State ---
let numRows = 5;
let numCols = 4;
let gridData: string[][] = Array(numRows).fill(null).map(() => Array(numCols).fill(''));

/**
 * Renders the entire spreadsheet grid based on the current state.
 */
function renderGrid() {
    if (!gridContainer) return;
    gridContainer.innerHTML = '';
    const table = document.createElement('table');

    // Create header row (A, B, C...)
    const thead = table.createTHead();
    const headerRow = thead.insertRow();
    const thCorner = document.createElement('th');
    headerRow.appendChild(thCorner); // Top-left corner cell
    for (let j = 0; j < numCols; j++) {
        const th = document.createElement('th');
        th.textContent = String.fromCharCode(65 + j); // A, B, C...
        headerRow.appendChild(th);
    }

    // Create data rows
    const tbody = table.createTBody();
    for (let i = 0; i < numRows; i++) {
        const row = tbody.insertRow();
        const thRow = document.createElement('th');
        thRow.textContent = (i + 1).toString(); // 1, 2, 3...
        row.appendChild(thRow);

        for (let j = 0; j < numCols; j++) {
            const cell = row.insertCell();
            const input = document.createElement('input');
            input.type = 'text';
            input.value = gridData[i][j];
            input.setAttribute('aria-label', `Cell ${String.fromCharCode(65 + j)}${i + 1}`);
            input.addEventListener('input', () => {
                gridData[i][j] = input.value;
            });
            cell.appendChild(input);
        }
    }
    gridContainer.appendChild(table);
}

/**
 * Converts the grid data into a CSV string format.
 */
function getDataAsCSV(): string {
    return gridData.map(row => row.join(',')).join('\n');
}

/**
 * Sets the loading state of the UI.
 * @param isLoading - Whether the app is in a loading state.
 */
function setLoading(isLoading: boolean) {
    generateBtn.disabled = isLoading;
    if (isLoading) {
        btnText.classList.add('hidden');
        btnLoader.classList.remove('hidden');
        outputContent.textContent = 'Generating...';
    } else {
        btnText.classList.remove('hidden');
        btnLoader.classList.add('hidden');
    }
}

/**
 * Handles the click event for the "Generate" button.
 */
async function handleGenerate() {
    const prompt = promptInput.value.trim();
    if (!prompt) {
        alert('Please enter a prompt.');
        return;
    }

    setLoading(true);
    outputContent.textContent = ''; // Clear previous output

    const dataCSV = getDataAsCSV();
    const fullPrompt = `
Here is some data in CSV format:
---
${dataCSV}
---

Based on this data, please perform the following task: ${prompt}
`;

    try {
        const response = await ai.models.generateContentStream({
            model: 'gemini-2.5-flash',
            contents: fullPrompt,
        });

        for await (const chunk of response) {
            outputContent.textContent += chunk.text;
        }
    } catch (error) {
        console.error('Error generating content:', error);
        outputContent.textContent = 'An error occurred. Please check the console for details.';
    } finally {
        setLoading(false);
    }
}

/**
 * Adds a new row to the grid.
 */
function addRow() {
    numRows++;
    gridData.push(Array(numCols).fill(''));
    renderGrid();
}

/**
 * Adds a new column to the grid.
 */
function addColumn() {
    numCols++;
    gridData.forEach(row => row.push(''));
    renderGrid();
}


// --- Event Listeners ---
generateBtn.addEventListener('click', handleGenerate);
addRowBtn.addEventListener('click', addRow);
addColBtn.addEventListener('click', addColumn);

// --- Initial Render ---
document.addEventListener('DOMContentLoaded', () => {
    renderGrid();
});
