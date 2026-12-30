// A WebdriverIO suite: configs/wdio's rules, not Cypress's, even though it's named *.spec.*.
import { expect } from 'chai'

describe('login', function () {
  it('shows the form', async function () {
    await browser.url('/login')
    await browser.pause(1000)
    expect(await $('form').isDisplayed()).to.be.true
  })
})
