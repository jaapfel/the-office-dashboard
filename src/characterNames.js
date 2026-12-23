// The scripts label speakers by first name only.
const FULL_NAMES = {
  Michael: 'Michael Scott',
  Dwight: 'Dwight Schrute',
  Jim: 'Jim Halpert',
  Pam: 'Pam Beesly',
  Andy: 'Andy Bernard',
};

export function fullCharacterName(speaker) {
  return FULL_NAMES[speaker] ?? speaker;
}
