import React from 'react'
import { Greeting } from './Greeting'

describe('Greeting', () => {
  it('renders', () => {
    cy.mount(<Greeting name="Ann" onLoad={async () => {}} />)
    cy.contains('Ann').should('exist')
  })
})
