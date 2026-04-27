export interface BilliardsQuestion {
  id: string;
  prompt: string;
  choices: string[];
  target: string;
  translation: string;
}

export const BILLIARDS_QUESTIONS: BilliardsQuestion[] = [
  { id: 'bq1', prompt: 'Ernesto ___ español muy bien.', choices: ['habla', 'dice'], target: 'habla', translation: 'Էռնեստոն շատ լավ է խոսում իսպաներեն:' },
  { id: 'bq2', prompt: 'Él me ___ la verdad siempre.', choices: ['habla', 'dice'], target: 'dice', translation: 'Նա ինձ միշտ ասում է ճշմարտությունը:' },
  { id: 'bq3', prompt: 'Nosotros ___ cada día.', choices: ['hablamos', 'decimos'], target: 'hablamos', translation: 'Մենք խոսում ենք ամեն օր:' },
  { id: 'bq4', prompt: '¿Qué ___ tú, Ernesto?', choices: ['hablas', 'dices'], target: 'dices', translation: 'Ի՞նջ ես ասում դու, Էռնեստո:' },
  { id: 'bq5', prompt: 'Ernesto ___ que vendrá.', choices: ['habla', 'dice'], target: 'dice', translation: 'Էռնեստոն ասում է, որ կգա:' },
  { id: 'bq6', prompt: 'Mañana ___ con mi amigo.', choices: ['hablaré', 'diré'], target: 'hablaré', translation: 'Վաղը ես կխոսեմ ընկերոջս հետ:' },
  { id: 'bq7', prompt: 'No le ___ mentiras a Ernesto.', choices: ['hables', 'digas'], target: 'digas', translation: 'Էռնեստոյին սուտ մի՛ ասա:' },
  { id: 'bq8', prompt: 'Ustedes ___ muy rápido.', choices: ['hablan', 'dicen'], target: 'hablan', translation: 'Դուք շատ արագ եք խոսում:' },
  { id: 'bq9', prompt: 'Lo que ___ es importante.', choices: ['hablas', 'dices'], target: 'dices', translation: 'Այն, ինչ ասում ես, կարևոր է:' },
  { id: 'bq10', prompt: 'Quiero ___ contigo ahora.', choices: ['hablar', 'decir'], target: 'hablar', translation: 'Ուզում եմ խոսել քեզ հետ հիմա:' }
];

export const ERNESTO_COLOR = "#4ade80"; // Bright green for Ernesto

