export const BUILTIN_VOICES = [
  // English
  { name: "Chelsie", language: "en", gender: "female" },
  { name: "Ryan", language: "en", gender: "male" },
  { name: "Aiden", language: "en", gender: "male" },
  { name: "Abigail", language: "en", gender: "female" },
  { name: "Aaliyah", language: "en", gender: "female" },
  { name: "Aaron", language: "en", gender: "male" },
  { name: "Bella", language: "en", gender: "female" },
  { name: "Brian", language: "en", gender: "male" },
  { name: "Bruce", language: "en", gender: "male" },
  { name: "Camila", language: "en", gender: "female" },
  { name: "Charlie", language: "en", gender: "male" },
  { name: "Charlotte", language: "en", gender: "female" },
  { name: "Daniel", language: "en", gender: "male" },
  { name: "Elijah", language: "en", gender: "male" },
  { name: "Emma", language: "en", gender: "female" },
  { name: "Ethan", language: "en", gender: "male" },
  { name: "Fiona", language: "en", gender: "female" },
  { name: "Grace", language: "en", gender: "female" },
  { name: "Harper", language: "en", gender: "female" },
  { name: "Isabella", language: "en", gender: "female" },
  { name: "James", language: "en", gender: "male" },
  { name: "Jacob", language: "en", gender: "male" },
  { name: "Jack", language: "en", gender: "male" },
  { name: "Jane", language: "en", gender: "female" },
  { name: "Lily", language: "en", gender: "female" },
  { name: "Logan", language: "en", gender: "male" },
  { name: "Lucas", language: "en", gender: "male" },
  { name: "Luke", language: "en", gender: "male" },
  { name: "Mason", language: "en", gender: "male" },
  { name: "Mia", language: "en", gender: "female" },
  { name: "Noah", language: "en", gender: "male" },
  { name: "Oliver", language: "en", gender: "male" },
  { name: "Olivia", language: "en", gender: "female" },
  { name: "Sophia", language: "en", gender: "female" },
  { name: "William", language: "en", gender: "male" },
  // Chinese
  { name: "Vivian", language: "zh", gender: "female" },
  { name: "Serena", language: "zh", gender: "female" },
  { name: "Uncle_Fu", language: "zh", gender: "male" },
  { name: "Dylan", language: "zh", gender: "male" },
  { name: "Eric", language: "zh", gender: "male" },
  { name: "Amber", language: "zh", gender: "female" },
  { name: "Cathy", language: "zh", gender: "female" },
  { name: "Cherry", language: "zh", gender: "female" },
  { name: "Claire", language: "zh", gender: "female" },
  { name: "David", language: "zh", gender: "male" },
  { name: "Emily", language: "zh", gender: "female" },
  { name: "Frank", language: "zh", gender: "male" },
  { name: "Gary", language: "zh", gender: "male" },
  { name: "Helen", language: "zh", gender: "female" },
] as const;

export type VoiceName = (typeof BUILTIN_VOICES)[number]["name"];

export const LANGUAGES = [
  { code: "ja", label: "日本語" },
  { code: "zh", label: "中国語" },
  { code: "en", label: "英語" },
  { code: "ko", label: "韓国語" },
] as const;

export const MODEL_SIZES = [
  { value: "0.6b", label: "0.6B（高速）" },
  { value: "1.7b", label: "1.7B（高品質）" },
] as const;

export const AUDIO_FORMATS = [
  { value: "wav", label: "WAV" },
  { value: "mp3", label: "MP3" },
] as const;

export const SAMPLE_RATE = 24000;

// Sample texts by language for quick fill (no AI generation needed)
export const SAMPLE_TEXTS: Record<string, Record<string, string>> = {
  tts: {
    ja: "桜の花が風に舞い散る春の午後、私は古い石段を登りながら、遠くに見える山々の稜線をぼんやりと眺めていました。空気はほんのり甘く、どこからか鳥のさえずりが聞こえてきます。こんな穏やかな日がずっと続けばいいのにと、ふと思いました。",
    zh: "在一个阳光明媚的午后，我漫步在古老的街道上，两旁的梧桐树投下斑驳的光影。微风轻轻吹过，带来了远处花园里桂花的香气。街角的老书店依然开着，橱窗里摆满了泛黄的旧书，仿佛在诉说着一段段被遗忘的故事。",
    en: "On a quiet Sunday morning, I walked along the cobblestone path that wound through the old garden. The roses were in full bloom, their petals glistening with morning dew. A gentle breeze carried the scent of lavender and freshly cut grass, and somewhere in the distance, a church bell began to toll.",
    ko: "가을이 깊어지는 어느 날, 나는 오래된 골목길을 천천히 걸었습니다. 붉게 물든 단풍잎이 바람에 흩날리며 발밑에 쌓여갔고, 어디선가 따뜻한 국밥 냄새가 풍겨왔습니다. 골목 끝에 있는 작은 카페에서 흘러나오는 재즈 선율이 가을의 정취를 한층 더해주었습니다.",
  },
  clone: {
    ja: "今日は皆さんにお伝えしたいことがあります。私たちのチームは半年にわたる開発を経て、ついに新しいプロジェクトを完成させました。このプロジェクトは、音声技術の可能性を大きく広げるものだと確信しています。",
    zh: "大家好，我想和你们分享一个好消息。经过团队半年的不懈努力，我们终于完成了这个全新的项目。这个项目将会彻底改变我们与技术互动的方式，我对此充满信心和期待。",
    en: "Good morning everyone, I have some exciting news to share with you today. After six months of dedicated work, our team has finally completed the new project. I truly believe this will transform the way we interact with technology in our daily lives.",
    ko: "여러분 안녕하세요, 오늘 좋은 소식을 전해드리고 싶습니다. 우리 팀이 반년간의 노력 끝에 드디어 새로운 프로젝트를 완성했습니다. 이 프로젝트가 우리의 일상에서 기술과 소통하는 방식을 크게 바꿀 것이라 확신합니다.",
  },
  design: {
    ja: "穏やかで温かみのある若い女性の声。中程度のピッチで、自然な会話調の話し方。優しい熱意と柔らかさがあり、聞く人を安心させるようなトーン。",
    zh: "一位年轻女性温暖清澈的声音。语调友好亲切，音高适中，说话方式自然随和。带着温柔的热情和轻柔感，让听者感到舒适和放松。",
    en: "A young woman with a warm, clear voice. Her tone is friendly and approachable, with a medium pitch and a natural, conversational speaking style. She speaks with gentle enthusiasm and a slight softness that makes the listener feel comfortable.",
    ko: "따뜻하고 맑은 목소리를 가진 젊은 여성. 친근하고 다가가기 쉬운 톤으로, 중간 피치에 자연스럽고 대화하는 듯한 말투를 가지고 있다. 부드러운 열정과 약간의 온화함이 듣는 사람을 편안하게 만든다.",
  },
};
