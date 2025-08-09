const readline = require('readline');

// Create readline interface
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

console.log("Paste the JSON input:");

// Read entire JSON string from user
let inputData = '';
rl.on('line', (line) => {
    inputData += line.trim();
}).on('close', () => {
    try {
        const data = JSON.parse(inputData);

        const n = data.keys.n; // total points
        const k = data.keys.k; // min points
        const m = k - 1; // degree (number)

        // Convert JSON into points array
        const points = Object.keys(data)
            .filter(key => key !== "keys")
            .map(xStr => {
                const x = BigInt(xStr);
                const base = parseInt(data[xStr].base, 10);
                const y = BigInt(parseInt(data[xStr].value, base));
                return { x, y };
            });

        // Pick first k points for solving
        const chosenPoints = points.slice(0, k);

        // Build A matrix and B vector
        let A = [];
        let B = [];

        chosenPoints.forEach(p => {
            let row = [];
            for (let power = m; power >= 0; power--) {
                row.push(p.x ** BigInt(power));
            }
            A.push(row);
            B.push(p.y);
        });

        // Gaussian elimination for BigInt
        function gaussianEliminationBigInt(a, b) {
            const n = a.length;
            for (let i = 0; i < n; i++) {
                // Find pivot
                let maxRow = i;
                for (let k = i + 1; k < n; k++) {
                    if (a[k][i] > a[maxRow][i]) {
                        maxRow = k;
                    }
                }
                [a[i], a[maxRow]] = [a[maxRow], a[i]];
                [b[i], b[maxRow]] = [b[maxRow], b[i]];

                let div = a[i][i];
                for (let j = i; j < n; j++) {
                    a[i][j] = a[i][j] / div;
                }
                b[i] = b[i] / div;

                for (let k = 0; k < n; k++) {
                    if (k !== i) {
                        let factor = a[k][i];
                        for (let j = i; j < n; j++) {
                            a[k][j] -= factor * a[i][j];
                        }
                        b[k] -= factor * b[i];
                    }
                }
            }
            return b;
        }

        const coefficients = gaussianEliminationBigInt(A, B);

        console.log("Secret (c) =", coefficients[coefficients.length - 1].toString());

    } catch (err) {
        console.error("Invalid JSON input.", err);
    }
});
