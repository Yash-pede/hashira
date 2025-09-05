function convertToDecimal(value, base) {
    return parseInt(value, parseInt(base));
}
// Lagrange interpolation returns the polynomial at any x
function lagrangePolynomial(shares, x) {
    var result = 0;
    var k = shares.length;
    for (var j = 0; j < k; j++) {
        var term = shares[j].y;
        for (var m = 0; m < k; m++) {
            if (m !== j) {
                term *= (x - shares[m].x) / (shares[j].x - shares[m].x);
            }
        }
        result += term;
    }
    return result;
}
// Function to check for false shares
function findFalseShares(allShares, polynomialShares, tolerance) {
    if (tolerance === void 0) { tolerance = 1e-6; }
    var falseShares = [];
    // For each share not used in polynomial interpolation
    for (var _i = 0, allShares_1 = allShares; _i < allShares_1.length; _i++) {
        var share = allShares_1[_i];
        // Evaluate polynomial at x of the share
        var estimatedY = lagrangePolynomial(polynomialShares, share.x);
        if (Math.abs(estimatedY - share.y) > tolerance) {
            falseShares.push(share);
        }
    }
    return falseShares;
}
function solveSecretSharingWithFalseShares(input) {
    var n = input.keys.n;
    var k = input.keys.k;
    var shares = [];
    // Parse shares and decode
    for (var key in input) {
        if (key !== "keys") {
            var base = input[key].base;
            var value = input[key].value;
            var x = parseInt(key);
            var y = convertToDecimal(value, base);
            shares.push({ x: x, y: y });
        }
    }
    shares.sort(function (a, b) { return a.x - b.x; });
    // Use first k shares to reconstruct (can be improved using robust schemes)
    var polynomialShares = shares.slice(0, k);
    // Recover secret as polynomial at x=0
    var secret = Math.round(lagrangePolynomial(polynomialShares, 0));
    // Find false shares - those not part of polynomialShares but inconsistent
    var remainingShares = shares.slice(k);
    var falseShares = findFalseShares(remainingShares, polynomialShares);
    console.log("Recovered secret:", secret);
    if (falseShares.length === 0) {
        console.log("No false shares detected.");
    }
    else {
        console.log("False shares detected:", falseShares);
    }
    return { secret: secret, falseShares: falseShares };
}
// Example usage with sample input as before
var sampleInput = {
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
};
solveSecretSharingWithFalseShares(sampleInput);
