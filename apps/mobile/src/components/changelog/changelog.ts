export type ChangelogType = 'added' | 'changed' | 'fixed' | 'removed'

export type Changelog = Array<
  {
    [key in ChangelogType]?: Array<string>
  } & {
    build: number
    major?: boolean
    thanks?: Array<string>
    version?: string
  }
>

export const changelog: Changelog = [
  {
    build: 99,
    fixed: ['Text posts should show up again'],
  },
  {
    added: [
      'You can *read aloud* the text contents of posts and comments from the menu',
      'New feeds added: for you, following, latest, news',
    ],
    build: 98,
    fixed: [
      'r/all should work again',
      "Some inline GIFs that weren't loading should now working properly",
    ],
  },
  {
    added: ['FAQ, terms, and privacy links added'],
    build: 97,
    changed: [
      'Loading deeply nested replies on a post now navigates you to a new screen so you can swipe back out of a thread',
    ],
  },
  {
    added: [
      '*NSFW search* option added',
      'Drawer will show your communities and users again',
      'You can now double tap the profile tab to switch accounts',
      'You can now tap the search tab while on the search tab to focus the search bar',
      'Text posts will have now show preview text in the feed',
      'You can now see and vote on polls',
    ],
    build: 96,
    changed: [
      'You will not be able to vote on or reply to locked or archived posts and comments anymore',
    ],
    fixed: [
      'Replying to long comments will not hide the editor again',
      'Post and comment translations should work again',
    ],
  },
  {
    added: [
      'You can now manage your Acorn subscription from the *Settings* tab',
      'Hiding a comment will also hide its replies',
      'Separate lists for saved posts and comments',
      'Post and comment editor now have support for headings and lists',
    ],
    build: 95,
    changed: [
      '*Hide seen posts* option removed from paywall',
      '*Sorting* options removed from paywall',
    ],
    fixed: [
      'Inline videos should work again',
      'Text that starts with a number will not be eagerly turned into a list',
    ],
  },
  {
    added: [
      'Deleted comments will now show in the comment list',
      '*Full width content* option added for iPad',
    ],
    build: 94,
    changed: [
      '*High contrast background* option removed from paywall',
      '*Mark as seen on vote* option removed from paywall',
      '*Mark as seen when viewing media* option removed from paywall',
      '*Mark as seen while scrolling* option removed from paywall',
      '*Video downloading* added behind paywall',
    ],
    fixed: [
      'Touchable things like buttons will now show the feedback by lowering the opacity',
      "Community name will not shrink in post card if there's more space for it to grow into",
      "Login screen should not go blank anymore. You'll be able to see the Reddit cookie banner properly",
      'You can now subscribe to the lifetime plan',
      'Videos will be muted if the post is tagged NSFW or spoiler and you have *Blur NSFW* or *Blur spoiler* enabled, even if *Mute feed* is disabled',
      'Restoring purchases should work now',
    ],
  },
  {
    added: [
      'Perforated cutoff option added to replace the blur cutoff for tall images',
    ],
    build: 93,
    changed: [
      'Thumbnails are now higher resolution; up to 1200px on the longest side',
      'All settings have been reset',
    ],
    fixed: [
      'Blank login screen',
      'Comments opening in browser instead of Acorn when *Use old Reddit links* is enabled',
      'Creating comments should work now',
      "Extra offset when scrolling to next comment so it doesn't get blurred",
      'You can now subscribe to the lifetime plan',
    ],
  },
]
