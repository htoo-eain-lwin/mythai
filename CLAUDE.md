# My Thai

A site for learning Thai, in Burmese and English. Read `README.md` first: it says where things are, how to add a word and how the site is published.

- Requests often come from a phone during a Thai class, such as "add ฝรั่งเศส, France" or a photo of a whiteboard. Do the whole job: the reading, both meanings, a place in a topic, and publishing. Look for the word in `src/data/lessons/` first, because it may be there already.
- A finished change goes to `main`, which publishes it. If only another branch can be pushed, open a pull request and merge it once lint and build pass.
- Never record sounds in a cloud session: leave out `audio`, and the publish job records and checks the word.
- Check the reading and tone of every Thai word against the tone rules. Mark a word `"sure": false` if its meaning is in doubt, and say so.
- After the push, look at the Actions run and say plainly whether the word is live and has its sound.
- Answer briefly and in plain words, with the result first.
- The site and this repository are public: no names, prices, schedules, contact details or keys.
