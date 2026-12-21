import { CronExpressionParser } from 'cron-parser';

const CRON_FIELDS = [
  { name: 'minute', min: 0, max: 59 },
  { name: 'hour', min: 0, max: 23 },
  { name: 'day of month', min: 1, max: 31 },
  { name: 'month', min: 1, max: 12 },
  { name: 'day of week', min: 0, max: 7 },
];

export function validateCronField(value, fieldIndex) {
  const { min, max, name } = CRON_FIELDS[fieldIndex];
  if (!value) throw new Error(`Enter a value for ${name}.`);
  const parseNumber = (raw) => {
    if (!/^\d+$/.test(raw)) throw new Error(`Use numbers from ${min} to ${max} in ${name}.`);
    const number = Number(raw);
    if (number < min || number > max) throw new Error(`${name} must be between ${min} and ${max}.`);
    return number;
  };
  for (const part of value.split(',')) {
    const [rangePart, stepPart, ...extra] = part.split('/');
    if (
      extra.length ||
      (stepPart !== undefined && (!/^\d+$/.test(stepPart) || Number(stepPart) < 1))
    )
      throw new Error(`Invalid step in ${name}.`);
    if (rangePart === '*') continue;
    const range = rangePart.split('-');
    if (range.length > 2) throw new Error(`Invalid range in ${name}.`);
    const start = parseNumber(range[0]);
    if (range.length === 2 && parseNumber(range[1]) < start)
      throw new Error(`The ${name} range must ascend.`);
  }
  return true;
}

export function validateCron(expression) {
  const fields = expression.trim().split(/\s+/);
  if (fields.length !== 5)
    throw new Error('Standard cron uses exactly five fields: minute hour day month weekday.');
  fields.forEach((field, index) => validateCronField(field, index));
  try {
    CronExpressionParser.parse(fields.join(' '), { tz: 'UTC', strict: false });
  } catch (error) {
    throw new Error(`Invalid cron expression: ${error.message}`);
  }
  return fields;
}

export function nextCronOccurrences(expression, count = 5, now = new Date()) {
  validateCron(expression);
  const interval = CronExpressionParser.parse(expression.trim(), {
    currentDate: now,
    tz: 'UTC',
    strict: false,
  });
  if (!Number.isInteger(count) || count < 1 || count > 20)
    throw new Error('Choose between 1 and 20 upcoming runs.');
  return Array.from({ length: count }, () => interval.next().toDate());
}
