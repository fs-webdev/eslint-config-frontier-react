import React, { useEffect, useState, type ReactElement } from 'react'

type Props = { first: string; last: string }

// Mistakes generated code makes: state derived in an effect, a swallowed error, a rethrow without its cause.
export function FullName({ first, last }: Props): ReactElement {
  const [fullName, setFullName] = useState('')
  useEffect(() => {
    setFullName(`${first} ${last}`)
  }, [first, last])
  return <p>{fullName}</p>
}

export function parse(json: string): unknown {
  try {
    return JSON.parse(json)
  } catch {}
  try {
    return JSON.parse(`"${json}"`)
  } catch (error) {
    throw new Error('Could not parse')
  }
}
