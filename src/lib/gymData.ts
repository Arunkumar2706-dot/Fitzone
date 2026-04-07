export interface GymMember {
  name: string;
  age: number;
  gender: string;
  height: number;
  weight: number;
  membershipType: string;
  workoutType: string;
  sessionsPerWeek: number;
  caloriesBurned: number;
}

export async function loadGymData(): Promise<GymMember[]> {
  const res = await fetch("/data/gym_dataset_500.csv");
  const text = await res.text();
  const lines = text.trim().split("\n").slice(1);
  return lines.map((line) => {
    const cols = line.split(",");
    return {
      name: cols[0],
      age: +cols[1],
      gender: cols[2],
      height: +cols[3],
      weight: +cols[4],
      membershipType: cols[5],
      workoutType: cols[6],
      sessionsPerWeek: +cols[7],
      caloriesBurned: +cols[8],
    };
  });
}

export function getAgeGroup(age: number): string {
  if (age < 25) return "18-24";
  if (age < 35) return "25-34";
  if (age < 45) return "35-44";
  if (age < 55) return "45-54";
  return "55+";
}
