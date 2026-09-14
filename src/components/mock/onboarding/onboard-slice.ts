
type Slide = { image: any; title: string; description: string };

const SLIDES: Slide[] = [
    {
        image: require('../../../../assets/onboarding/onboard1.jpg'),
        title: 'Your Complete\nRental Hub',
        description: 'Everything you need to find, connect, and rent with confidence in one seamless platform.',
    },
    {
        image: require('../../../../assets/onboarding/Onboard2.jpg'),
        title: 'Find the\nPerfect Match',
        description: 'Browse thousands of verified listings with smart search and filters that match your lifestyle and budget.',
    },
    {
        image: require('../../../../assets/onboarding/Onboard3.jpg'),
        title: 'Connect with\nConfidence',
        description: 'Message, share, and schedule with landlords, agents, or tenants securely within the app.',
    },
    {
        image: require('../../../../assets/onboarding/Onboard4.jpg'),
        title: 'Finalize with\nSecurity',
        description: 'Sign agreements and make payments securely. Your data and transactions are always protected.',
    },
];




export default SLIDES 