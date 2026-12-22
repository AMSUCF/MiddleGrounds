import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:"Salter Garden • Garden atlas",description:"Explore seven lakeside garden zones, the landscape plan and the garden journal.",icons:{icon:"/favicon.svg"}}
export default function RootLayout({children}:{children:React.ReactNode}){
return <html lang="en"><body>{children}</body></html>
}
