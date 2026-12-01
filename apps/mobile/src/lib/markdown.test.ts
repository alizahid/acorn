/// <reference types="bun" />

import { describe, expect, test } from 'bun:test'

import { transformMarkdown } from './markdown'

describe('transformMarkdown', () => {
  test.each([
    // Reddit's editor: image, hard break, text. Must be its own paragraph.
    ['![gif](giphy|abc)  \nHello there ', '![](giphy|abc)\n\nHello there'],
    ['Hello there  \n![gif](giphy|abc)', 'Hello there\n\n![](giphy|abc)'],
    ['![img](x.png)\\\nHello', '![](x.png)\n\nHello'],
    // Already separate paragraphs: unchanged.
    ['Hello\n\n![gif](giphy|abc)', 'Hello\n\n![](giphy|abc)'],
    // Ordinary hard breaks between text lines stay.
    ['one  \ntwo', 'one  \ntwo'],
  ])('%p', (input, expected) => {
    expect(transformMarkdown(input)).toBe(expected)
  })
})
