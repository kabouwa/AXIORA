import Services from "@/components/public/Services";
import Hero from "@/components/public/Hero";
import Approach from "@/components/public/Approach";
import WhyAxiora from "@/components/public/WhyAxiora";


export default function Home() {
    return (
        <>
            <title>AXIORA | Cabinet de conseil et accompagnement des entreprises</title>
            <Hero />
            <Services />
            <Approach />
            <WhyAxiora />
        </>
    )
}