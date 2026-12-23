import React, { useEffect, useState, type ReactElement } from 'react'

type Props = { name: string; onLoad: () => Promise<void> }

export function Greeting({ name, onLoad }: Props): ReactElement {
  const [count, setCount] = useState(0)
  useEffect(() => {
    onLoad()
  }, [])
  const label = name as unknown as string
  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      {count && label}
    </button>
  )
}
