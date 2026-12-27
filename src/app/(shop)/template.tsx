"use client";
import { motion, useReducedMotion } from 'framer-motion';
export default function Template({children}:{children:React.ReactNode}){const reduced=useReducedMotion();return <motion.div initial={{opacity:0,y:reduced?0:5}} animate={{opacity:1,y:0}} transition={{duration:reduced?0:.16}}>{children}</motion.div>;}
