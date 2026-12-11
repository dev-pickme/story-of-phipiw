const EMOTIONS = {
  male: {
    normal: 'neutral', happy: 'happy', shy: 'wink_heart', surprised: 'cheer',
    sad: 'sit', annoyed: 'adjust_glasses', thinking: 'thinking',
  },
  female: {
    normal: 'neutral', happy: 'happy', shy: 'cheeks_heart', surprised: 'cheer',
    sad: 'sit', annoyed: 'arms_crossed_heart', thinking: 'sit',
  },
};

export function characterAsset(character, expression = 'neutral') {
  const id = character === 'phi' || character === 'male' ? 'male' : 'female';
  const file = EMOTIONS[id][expression] || expression || 'neutral';
  return `character_sprites/${id}/expressions/${file}.png`;
}

export function portraitAsset(character) {
  return `character_sprites/${character === 'phi' || character === 'male' ? 'male' : 'female'}/portrait.png`;
}
