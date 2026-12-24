import { Fragment } from 'react'
import { ThaiText } from './ThaiText'

/** A heading or label, which may hold Thai. It breaks lines only at spaces: left alone, the browser splits Burmese words in the middle. */
export const Phrases = ({ text }: { text: string }) =>
  text.split(' ').map((phrase, index) => (
    <Fragment key={index}>
      {index > 0 && ' '}
      <span className="inline-block">
        <ThaiText text={phrase} />
      </span>
    </Fragment>
  ))
