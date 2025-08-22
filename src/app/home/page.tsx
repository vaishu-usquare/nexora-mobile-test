'use client'
import Link from "next/link"
import Image from "next/image"

const HomePage = () => {
  return (
    <div className="container mx-auto pb-20 mobile_container">
        <Link href="https://www.andy-presale.com/" className="cursor-pointer">
            <Image src="/images/homebanner.png" alt="Home" priority={true} width={1000} height={1000}  className="w-full h-full object-cover"/>
        </Link>
        <Link href="/plan" className="cursor-pointer mt-4">
            <Image src="/images/subscription.png" alt="Home" priority={true} width={1000} height={1000}  className="w-full h-full object-cover"/>
        </Link>
    </div>
  )
}

export default HomePage

