export default function DonateRedirect(){return null}
export function getServerSideProps(){return {redirect:{destination:'/rikbux',permanent:false}}}
