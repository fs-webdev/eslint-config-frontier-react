import { Greeting } from './Greeting'

export default { title: 'Greeting', component: Greeting }

export const Default = { name: 'Default', args: { name: 'Ada', onLoad: () => Promise.resolve() } }
