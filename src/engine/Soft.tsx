import { Fragment } from 'react'
import { breakLong } from './text.ts'

/** Text with good places to wrap long names. <wbr> leaves nothing behind when the text is copied. */
export const Soft = ({ text }: { text: string }) => breakLong(text).map((part, i) => <Fragment key={i}>{i > 0 && <wbr />}{part}</Fragment>)
