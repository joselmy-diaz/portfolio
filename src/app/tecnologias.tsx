"use client"
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react';
import logo from "@/icon/favicon.svg"
import cpp from "@/icon/icons8-c++.svg"
import githut from "@/icon/icons8-github.svg"
import js from "@/icon/icons8-javascript.svg"
import bash from "@/icon/icons8-bash.svg"
import python from "@/icon/icons8-python.svg"
import git from "@/icon/icons8-git.svg"
import arch from "@/icon/icons8-arch-linux.svg"
import Card from "@/components/card/index";


export default function CardTec () {
  var info = [
    {"img": cpp, "title":'C++'},
    {'img': githut, "title":'Githut'},
    {'img': bash, "title":'Bash',},
    {'img': js,"title":'javascript'},
    {'img': git, "title":'Git'},
    {'img': arch, "title":'Arch'},
    {'img': python,"title":'Python'},
  ];
  const circlesRef = useRef(null);
  const [angles, setAngles] = useState(Array.from({ length: info.length }, (_, i) => (2 * Math.PI) / (info.length) * i));

  useEffect(() => {
    const interval = setInterval(() => {
      setAngles(angles => angles.map(angle => angle + 0.005));
    }, 10);
    return () => clearInterval(interval);
  }, []);

  return (
    <Card id='TecCard' title='Tecnologias'  description='Tengo experiencia en las siguientes tecnologias en desarrollo de software y aplicaciones'>
        <div className='contenedo-spiner'>
        <div className='conteter-img'  ref={circlesRef} >
          <Image key={0} className="circle-img" alt={"logo icon"}  src={logo}/>
          {info.map((des, i) => (
            <Image key={i} className="circle-img"
              style={{
                left: `${(150 * Math.cos(angles[i]))}px`,
                top: `${(150 * Math.sin(angles[i]))}px`
              }}
              alt={des.title + " icon"}
              src={des.img}
            />
          ))}
        </div>
      </div>
    </Card>
  );
}
