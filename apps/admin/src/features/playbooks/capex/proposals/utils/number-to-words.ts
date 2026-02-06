/**
 * Convert number to words (Indian numbering system)
 * Supports Lakhs and Crores
 * Amount is expected to be in Lacs (Lakhs) unit
 */

const ones = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const tens = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];

/**
 * Convert a number less than 100 to words
 */
function convertTens(num: number): string {
  if (num === 0) return '';
  if (num < 20) return ones[num];
  const ten = Math.floor(num / 10);
  const one = num % 10;
  return one > 0 ? `${tens[ten]} ${ones[one]}` : tens[ten];
}

/**
 * Convert a number less than 1000 to words
 */
function convertHundreds(num: number): string {
  if (num === 0) return '';
  if (num < 100) return convertTens(num);
  const hundred = Math.floor(num / 100);
  const remainder = num % 100;
  const hundredText = `${ones[hundred]} Hundred`;
  return remainder > 0 ? `${hundredText} ${convertTens(remainder)}` : hundredText;
}

/**
 * Convert number to words in Indian numbering system
 * @param amount - Amount in Lacs (Lakhs) - e.g., 50 means 50 Lakhs, 1.5 means 1.5 Lakhs
 * @returns String representation in words (e.g., "Fifty Lakhs Only", "One Lakh Fifty Thousand Only")
 */
export function numberToWords(amount: number): string {
  if (amount === 0) return 'Zero Only';
  if (amount < 0) return 'Invalid Amount';
  if (!isFinite(amount)) return 'Invalid Amount';

  // Split into integer and decimal parts
  const parts = amount.toString().split('.');
  const integerPart = parseInt(parts[0] || '0', 10);
  const decimalPart = parts[1] ? parseFloat('0.' + parts[1]) : 0;

  const words: string[] = [];

  // Handle Crores (100 Lakhs = 1 Crore)
  if (integerPart >= 100) {
    const crores = Math.floor(integerPart / 100);
    const croresWords = convertHundreds(crores);
    words.push(croresWords);
    words.push(crores === 1 ? 'Crore' : 'Crores');
  }

  // Handle Lakhs (remaining after crores)
  const remainingLakhs = integerPart % 100;
  if (remainingLakhs > 0) {
    const lakhsWords = convertHundreds(remainingLakhs);
    words.push(lakhsWords);
    words.push(remainingLakhs === 1 ? 'Lakh' : 'Lakhs');
  }

  // Handle decimal part (thousands and hundreds)
  if (decimalPart > 0) {
    // Convert decimal to absolute value: 0.5 Lakhs = 50,000 = 50 Thousands
    const absoluteValue = Math.round(decimalPart * 100000); // Convert to absolute rupees
    
    if (absoluteValue >= 1000) {
      const thousands = Math.floor(absoluteValue / 1000);
      const thousandsWords = convertHundreds(thousands);
      words.push(thousandsWords);
      words.push(thousands === 1 ? 'Thousand' : 'Thousands');
    }

    const remainingHundreds = absoluteValue % 1000;
    if (remainingHundreds > 0) {
      const hundredsWords = convertHundreds(remainingHundreds);
      words.push(hundredsWords);
    }
  }

  // If no words generated, return zero
  if (words.length === 0) {
    return 'Zero Only';
  }

  // Join words and add "Only" at the end
  return `${words.join(' ')} Only`;
}

