// math formulas for the dailyreport stats

export function getCars(cars: string): string {
  // Excel form: ((c*6)*8)*80%
  return String(Number(cars) * 6 * 8 * 0.8);
}

export function getMotorcycles(motorcycles: string): string {
  // Excel form: ((m*6)*8)*80%
  return String(Number(motorcycles) * 6 * 8 * 0.8);
}

export function getPersons(
  persons: string,
  motorcycles: string,
  cars: string
): string {
  // Excel form: (((p+m+(c*2)*6)*8)*80%)
  const carsRes: number = Number(cars) * 2; // c*2
  return String(
    (Number(persons) + Number(motorcycles) + carsRes * 6) * 8 * 0.8
  );
}
