import { ImageSourcePropType } from 'react-native';

export type Option = {
  id: string;
  title: string;
  description: string;
  image: ImageSourcePropType;
};

const icon = {
  diabetes: require('../assets/images/icons/diabetes.png'),
  pcos: require('../assets/images/icons/pcos.png'),
  thyroid: require('../assets/images/icons/thyroid.png'),
  cholesterol: require('../assets/images/icons/cholesterol.png'),
  bloodPressure: require('../assets/images/icons/bloodpressure.png'),
  none: require('../assets/images/icons/none.png'),
  fitness: require('../assets/images/icons/fitness.png'),
  eatHealthier: require('../assets/images/icons/eat_healthier.png'),
  managePcos: require('../assets/images/icons/manage_pcos.png'),
  sleep: require('../assets/images/icons/sleep.png'),
  stress: require('../assets/images/icons/stress.png'),
  overallHealth: require('../assets/images/icons/overall_health.png'),
  nonVeg: require('../assets/images/icons/nonveg.png'),
  eggetarian: require('../assets/images/icons/eggetarian.png'),
  vegan: require('../assets/images/icons/vegan.png'),
  glutenFree: require('../assets/images/icons/glutenfree.png'),
  diabetesFood: require('../assets/images/icons/diabetes_food.png'),
  noPreference: require('../assets/images/icons/no_preference.png'),
};

/** "Tell us About You" — step 1 */
export const HEALTH_CONDITIONS: Option[] = [
  { id: 'diabetes', title: 'Diabetes', description: 'High blood sugar or under treatment', image: icon.diabetes },
  { id: 'pcos', title: 'PCOS', description: 'Hormonal imbalance, irregular periods', image: icon.pcos },
  { id: 'thyroid', title: 'Thyroid', description: 'Underactive or overactive thyroid', image: icon.thyroid },
  { id: 'cholesterol', title: 'High Cholesterol', description: 'Elevated cholesterol levels', image: icon.cholesterol },
  { id: 'blood_pressure', title: 'Blood Pressure', description: 'High or low blood pressure', image: icon.bloodPressure },
  { id: 'none', title: 'None', description: 'I don’t have any known conditions', image: icon.none },
];

/** "What are your health goals?" — step 2 */
export const HEALTH_GOALS: Option[] = [
  // TODO: swap icon when the Figma asset is exported (hidden under the header in the prototype video)
  { id: 'weight', title: 'Weight Management', description: 'Lose, gain or maintain a healthy weight.', image: icon.fitness },
  { id: 'fitness', title: 'Improve Fitness', description: 'Build strength, stamina and energy.', image: icon.fitness },
  { id: 'eat_healthier', title: 'Eat Healthier', description: 'Build better eating habits.', image: icon.eatHealthier },
  { id: 'manage_pcos', title: 'Manage PCOS', description: 'Support hormonal balance and cycle health.', image: icon.managePcos },
  { id: 'sleep', title: 'Get Better Sleep', description: 'Improve sleep quality and routine.', image: icon.sleep },
  { id: 'stress', title: 'Reduce Stress', description: 'Stay calm and improve mental well-being.', image: icon.stress },
  { id: 'overall_health', title: 'Improve Overall Health', description: 'Feel healthier and more energetic.', image: icon.overallHealth },
];

/** "What are your food preferences?" — step 3 */
export const FOOD_PREFERENCES: Option[] = [
  // TODO: confirm with Figma — partially hidden first item in the prototype video
  { id: 'vegetarian', title: 'Vegetarian', description: 'Plant-based with dairy, no meat or eggs.', image: icon.vegan },
  { id: 'non_veg', title: 'Non-Vegetarian', description: 'Includes meat, chicken or fish.', image: icon.nonVeg },
  { id: 'eggetarian', title: 'Eggetarian', description: 'Includes eggs (no meat or fish).', image: icon.eggetarian },
  { id: 'vegan', title: 'Vegan', description: 'Completely plant-based.', image: icon.vegan },
  { id: 'gluten_free', title: 'Gluten-Free', description: 'Avoids gluten (wheat, barley, rye).', image: icon.glutenFree },
  { id: 'diabetic', title: 'Diabetes', description: 'High blood sugar or under treatment', image: icon.diabetesFood },
  { id: 'no_preference', title: 'No Specific Preference', description: 'I’m open to all food options.', image: icon.noPreference },
];
