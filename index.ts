type Share = { x: number; y: number };

interface InputData {
  keys: { n: number; k: number };
  [key: string]: any;
}

function convertToDecimal(value: string, base: string): number {
  return parseInt(value, parseInt(base));
}

// Lagrange interpolation returns the polynomial at any x
function lagrangePolynomial(shares: Share[], x: number): number {
  let result = 0;
  const k = shares.length;

  for (let j = 0; j < k; j++) {
    let term = shares[j].y;
    for (let m = 0; m < k; m++) {
      if (m !== j) {
        term *= (x - shares[m].x) / (shares[j].x - shares[m].x);
      }
    }
    result += term;
  }
  return result;
}

// Function to check for false shares
function findFalseShares(
  allShares: Share[],
  polynomialShares: Share[],
  tolerance = 1e-6
): Share[] {
  const falseShares: Share[] = [];

  // For each share not used in polynomial interpolation
  for (const share of allShares) {
    // Evaluate polynomial at x of the share
    const estimatedY = lagrangePolynomial(polynomialShares, share.x);
    if (Math.abs(estimatedY - share.y) > tolerance) {
      falseShares.push(share);
    }
  }

  return falseShares;
}

function solveSecretSharingWithFalseShares(input: InputData) {
  const n: number = input.keys.n;
  const k: number = input.keys.k;
  const shares: Share[] = [];

  // Parse shares and decode
  for (const key in input) {
    if (key !== "keys") {
      const base: string = input[key].base;
      const value: string = input[key].value;
      const x = parseInt(key);
      const y = convertToDecimal(value, base);
      shares.push({ x, y });
    }
  }

  shares.sort((a, b) => a.x - b.x);

  // Use first k shares to reconstruct (can be improved using robust schemes)
  const polynomialShares = shares.slice(0, k);

  // Recover secret as polynomial at x=0
  const secret = Math.round(lagrangePolynomial(polynomialShares, 0));

  // Find false shares - those not part of polynomialShares but inconsistent
  const remainingShares = shares.slice(k);
  const falseShares = findFalseShares(remainingShares, polynomialShares);

  console.log("Recovered secret:", secret);
  if (falseShares.length === 0) {
    console.log("No false shares detected.");
  } else {
    console.log("False shares detected:", falseShares);
  }

  return { secret, falseShares };
}

// Example usage with sample input as before
const sampleInput = {
    "keys": {
        "n": 4,
        "k": 3
    },
    "1": {
        "base": "10",
        "value": "4"
    },
    "2": {
        "base": "2",
        "value": "111"
    },
    "3": {
        "base": "10",
        "value": "12"
    },
    "6": {
        "base": "4",
        "value": "213"
    }
}

solveSecretSharingWithFalseShares(sampleInput);
