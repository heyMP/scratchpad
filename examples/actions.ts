/// <reference path="../types.d.ts" />
let count = 0;

action('Increment', () => log(++count));
action('Decrement', () => log(--count));
action('Reset', async () => {
  await new Promise(resolve => setTimeout(resolve, 800));
  count = 0;
  log(count);
});

await action('Continue');
const choice = await action(['Double', 'Leave as is']);
if (choice === 'Double') count *= 2;
log(count);
