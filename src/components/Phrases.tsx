import { Fragment } from 'react'

/** Breaks lines only at spaces. Left alone, the browser splits Burmese words in the middle, which shows in big headings and small labels. */
export const Phrases = ({ text }: { text: string }) =>
  text.split(' ').map((phrase, index) => (
    <Fragment key={index}>
      {index > 0 && ' '}
      <span className="inline-block">{phrase}</span>
    </Fragment>
  ))
