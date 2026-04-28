/**
 * Adapter for Nationwide (UK) bank CSV format
 * Headers: Date, Transaction type, Description, Paid out, Paid in, Balance
 *
 * Only processes outgoing transactions (money leaving the account)
 */
export class NationwideAdapter {
    name = 'Nationwide (UK)';
    canParse(headers) {
        const required = ['date', 'transaction type', 'description', 'paid out', 'paid in', 'balance'];
        const normalizedHeaders = headers.map(h => h.toLowerCase().trim());
        return required.every(r => normalizedHeaders.includes(r));
    }
    parseRow(row) {
        try {
            const dateStr = row['Date'] || row['date'];
            const transactionType = row['Transaction type'] || row['transaction type'];
            const description = row['Description'] || row['description'];
            const paidOutStr = row['Paid out'] || row['paid out'];
            const paidInStr = row['Paid in'] || row['paid in'];
            if (!dateStr || !description) {
                return null;
            }
            // Parse amounts (remove £ and commas, handle empty strings)
            const paidOut = this.parseAmount(paidOutStr);
            const paidIn = this.parseAmount(paidInStr);
            // Only process outgoing transactions - skip if money is coming in
            if (paidIn > 0) {
                return null;
            }
            // Skip if there's no outgoing amount (neither in nor out)
            if (paidOut === 0) {
                return null;
            }
            // Parse date in format "28 Jan 2026"
            const date = this.parseDate(dateStr);
            if (!date) {
                return null;
            }
            return {
                date,
                transactionType: transactionType || 'Unknown',
                description: description.trim(),
                amount: paidOut,
            };
        }
        catch (error) {
            return null;
        }
    }
    parseDate(dateStr) {
        try {
            // Format: "28 Jan 2026"
            const parts = dateStr.trim().split(' ');
            if (parts.length !== 3)
                return null;
            const day = parseInt(parts[0], 10);
            const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
            const month = monthNames.indexOf(parts[1].toLowerCase());
            const year = parseInt(parts[2], 10);
            if (isNaN(day) || month === -1 || isNaN(year)) {
                return null;
            }
            return new Date(year, month, day);
        }
        catch {
            return null;
        }
    }
    parseAmount(amountStr) {
        if (!amountStr || amountStr.trim() === '') {
            return 0;
        }
        const cleaned = amountStr
            .replace(/[£$,]/g, '')
            .trim();
        const parsed = parseFloat(cleaned);
        return isNaN(parsed) ? 0 : parsed;
    }
}
