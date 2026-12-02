export const catalog = [
  { slug: 'walkthrough', name: 'Walkthrough', title: 'From Send to receipt', description: 'Follow one text message from the composer to the admission commit.' },
  { slug: 'explorer', name: 'Explorer', title: 'Inside the Pipal host', description: 'Open a region to see what it holds and what it talks to.' },
  { slug: 'filetree', name: 'FileTree', title: 'The data directory', description: 'Read the files a Pipal host keeps and the state each one owns.' },
  { slug: 'anatomy', name: 'Anatomy', title: 'The Docker create arguments', description: 'Read the arguments Pipal builds for an isolated project call.' },
  { slug: 'compare', name: 'Compare', title: 'Three ways to reach a project', description: 'Compare the host reader, Docker, and a development workspace on This machine or SSH machine.' },
  { slug: 'quiz', name: 'Quiz', title: 'A message outlives the tab', description: 'Check what you know about admission and the conversation stream.' },
  { slug: 'streamplayer', name: 'StreamPlayer', title: 'A new stream starts with a snapshot', description: 'Replay an illustrated conversation stream. Payloads are abbreviated and timing is compressed.' },
] as const;
