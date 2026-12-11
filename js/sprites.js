export function characterAsset(character,expression='neutral'){const id=character==='phi'?'male':'female';return `character_sprites/${id}/expressions/${expression}.png`}
export function portraitAsset(character){return `character_sprites/${character==='phi'?'male':'female'}/portrait.png`}
