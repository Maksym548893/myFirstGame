import { useEffect, useRef, useState } from "react";

import './indexes.css'

import diamondUrl from '../img/diamondBlue.svg';

import gsap from 'gsap';


export function MyFirstOwnGame() {
    const canvasRef = useRef(null)

    const gameState = useRef({
        projectiles: [],
        enemies: [],
        particles: [],
        prizes: [],
        ourScore: 0,
        ourDiamondScore: 0,
        combo: 0
    })

        const [isModalWindow, setIsModalWindow] = useState(true)    
        const [scoreEl, setScoreEl] = useState(0)
        const [lastScore, setLastScore] = useState(0)
        const [diamondEl, setDiamondEl] = useState(0)
        const [lastDiamondScore, setLastDiamondScore] = useState(0)
        const [combosEl, setCombosEl] = useState(0)

    const OwnSystem = useEffect(() => {
        const canvas = canvasRef.current
        const gmx = canvas.getContext('2d')

        canvas.width = window.innerWidth
        canvas.height = window.innerHeight

        const startBtn = document.querySelector('#startGame')

        class Main_Player {
            constructor(x, y, radius, color) {
                this.x = x
                this.y = y
                this.radius = radius
                this.color = color
            }

            draw() {
                const gradient = gmx.createLinearGradient(
                    this.x, this.y - this.radius,
                    this.x, this.y + this.radius
                )
                gradient.addColorStop(0, '#E94560')
                gradient.addColorStop(1, '#3E2F5B')

                gmx.beginPath()
                gmx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
                gmx.fillStyle = gradient
                gmx.fill()
            }
        }

        class Projectile {
            constructor(x, y, radius, color, velocity) {
                this.x = x
                this.y = y
                this.radius = radius
                this.color = color
                this.velocity = velocity
            }

            draw() {
                const gradient = gmx.createLinearGradient(
                    this.x, this.y - this.radius,
                    this.x, this.y + this.radius
                )
                gradient.addColorStop(0, '#D4145A')
                gradient.addColorStop(1, '#FBB03B')

                gmx.beginPath()
                gmx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
                gmx.fillStyle = gradient
                gmx.fill()
            }

            update() {
                this.draw()
                this.x = this.x + this.velocity.x
                this.y = this.y + this.velocity.y
            }
        }

        class Enemy {
            constructor(x, y, radius, color, velocity) {
                this.x = x
                this.y = y
                this.radius = radius
                this.color = color
                this.velocity = velocity
            }

            draw() {
                gmx.beginPath()
                gmx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
                gmx.fillStyle = this.color
                gmx.fill()
            }

            update() {
                this.draw()
                this.x = this.x + this.velocity.x
                this.y = this.y + this.velocity.y
            }
        }

        class Particle {
            constructor(x, y, radius, color, velocity, alpha) {
                this.x = x
                this.y = y
                this.radius = radius
                this.color = color
                this.velocity = velocity
                this.alpha = alpha
            }

            draw() {
                gmx.save()
                gmx.globalAlpha = this.alpha
                gmx.beginPath()
                gmx.arc(this.x, this.y, this.radius, 0, Math.PI * 2)
                gmx.fillStyle = this.color
                gmx.fill()
                gmx.restore()
            }

            update() {
                this.draw()
                this.x = this.x + this.velocity.x
                this.y = this.y + this.velocity.y
                this.alpha = this.alpha - 0.01
            }
        }

        class Prize {
            constructor(x, y, image, height, width, velocity) {
                this.x = x
                this.y = y
                this.image = image
                this.height = height
                this.width = width
                this.velocity = velocity
                this.radius = width / 2
            }

            draw() {


                gmx.beginPath()
                gmx.drawImage(this.image, this.x - this.width / 2, this.y - this.height / 2, this.width, this.height)
            }

            update() {
                this.draw()
                this.x = this.x + this.velocity.x
                this.y = this.y + this.velocity.y
            }
        }

        const x = canvas.width / 2
        const y = canvas.height / 2

        const main_player = new Main_Player(x, y, 35)
        let startID
        let PrizeInterval
        let EnemyInterval

        function ResetGame() {
                gameState.current.projectiles.length = 0
                gameState.current.enemies.length = 0
                gameState.current.particles.length = 0
                gameState.current.prizes.length = 0
        }


        function funcForStart() {
        startID = requestAnimationFrame(funcForStart)
        gmx.fillStyle = 'rgba(19, 14, 14, 0.2)'
        gmx.fillRect(0, 0, canvas.width, canvas.height)
        main_player.draw()
        gameState.current.projectiles.forEach((projectile, indexForProjectiles) => {
        projectile.update()

        if(projectile.x + projectile.radius < 0 || projectile.x + projectile.radius > canvas.width || projectile.y + projectile.radius < 0 || projectile.y + projectile.radius > canvas.height) 
        {setTimeout(() => {
            gameState.current.projectiles.splice(indexForProjectiles, 1)
        }, 0);}
        })
        gameState.current.particles.forEach((particle, indexForPArticles) => {
            if(particle.alpha < 0) {
                gameState.current.particles.splice(indexForPArticles, 1)
            } else {
                particle.update()
            }
        })

        for (let i = gameState.current.enemies.length - 1; i >= 0; i--) {
            const enemy = gameState.current.enemies[i]
            enemy.update()

            const distance = Math.hypot(main_player.x - enemy.x, main_player.y - enemy.y)

            if(distance - main_player.radius - enemy.radius < 1) {
                cancelAnimationFrame(startID)
                setIsModalWindow(true)
                ResetGame()
            }

            for (let j = gameState.current.projectiles.length - 1; j >= 0; j--) {
                const project = gameState.current.projectiles[j]

                const distance = Math.hypot(project.x - enemy.x, project.y - enemy.y)

                if(distance - project.radius - enemy.radius < 1) {

                    for (let i = 0; i < enemy.radius * 2; i++) {
                        gameState.current.particles.push(new Particle(project.x, project.y, 2.5, enemy.color, {
                            x:  (Math.random() - 0.5) * (Math.random() * 5),
                            y:  (Math.random() * 5) * (Math.random() * 5),
                        },
                    1
                    ))
                    }

                if(enemy.radius - 15 > 5) {
                    gameState.current.ourScore += Math.round(Math.random() * 60)
                    setScoreEl(gameState.current.ourScore)

                    gsap.to(enemy, {
                        radius: enemy.radius - 15
                    })
                    setTimeout(() => {
                        gameState.current.projectiles.splice(j, 1)
                    }, 0)
                } else {
                    setTimeout(() => {
                        gameState.current.projectiles.splice(j, 1)
                        gameState.current.enemies.splice(i, 1)
                        setCombosEl(gameState.current.combo)
                        gameState.current.combo += 1
                        if(gameState.current.combo <= 1) {
                            gameState.current.ourScore += 200
                        } else if(gameState.current.combo >= 1 && gameState.current.combo <= 10) {
                            gameState.current.ourScore += 220
                        } else if(gameState.current.combo > 10) {
                            gameState.current.ourScore += 300
                        }
                        setScoreEl(gameState.current.ourScore)
                        setLastScore(gameState.current.ourScore)
                        setCombosEl(gameState.current.combo)
                    }, 0)
                }


                }


            }


        }

        for (let i = gameState.current.prizes.length - 1; i >= 0; i--){
            const prize = gameState.current.prizes[i]
            prize.update()
            
            const distance = Math.hypot(main_player.x - prize.x, main_player.y - prize.y)

            if(distance - main_player.radius - prize.radius < 1) {
                gameState.current.prizes.splice(i, 1)
            }

            for (let j = gameState.current.projectiles.length - 1; j >= 0; j--) {
                const project = gameState.current.projectiles[j]

                const distance = Math.hypot(project.x - prize.x, project.y - prize.y)

                if(distance - project.radius - prize.radius < 1) {

                    for (let i = 0; i < prize.radius * 2; i++) {
                        gameState.current.particles.push(new Particle(project.x, project.y, 2.5, '#AAC1F0', {
                            x:  (Math.random() - 0.5) * (Math.random() * 5),
                            y:  (Math.random() * 5) * (Math.random() * 5),
                        },
                    1
                    ))
                    }

                    if(prize.height - 10 < 5 && prize.width - 10 < 5) {
                        gameState.current.ourDiamondScore += 1
                        setDiamondEl(gameState.current.ourDiamondScore)

                        gsap.to(prize, {
                            height: prize.height - 5,
                            width: prize.height - 5,
                            radius: prize.width / 2
                        })
                        setTimeout(() => {
                            gameState.current.projectiles.splice(j, 1)
                        }, 0)
                    } else {
                        setTimeout(() => {
                            gameState.current.projectiles.splice(j, 1)
                            gameState.current.prizes.splice(i, 1)
                        }, 0);
                        gameState.current.ourDiamondScore += 1
                        setDiamondEl(gameState.current.ourDiamondScore)
                        setLastDiamondScore(gameState.current.ourDiamondScore)
                    }


                }
            }
        }
        }

        const StartSpawning = () => {

        clearInterval(PrizeInterval)
        clearInterval(EnemyInterval)

        function funcForPrize() {

        PrizeInterval = setInterval(() => {
            let x
            let y

            const height = 35
            const width = 35

            const radius = width / 2

            if(Math.random() < 0.5) {
                x = Math.random() < 0.5 ? 0 - radius : canvas.width + radius
                y = Math.random() * canvas.height
            } else {
                x = Math.random() * canvas.width
                y = Math.random() < 0.5 ? 0 - radius : canvas.height + radius
            }

            const img = new Image()
            img.src = diamondUrl

            const angle = Math.atan2(canvas.height / 2 - y, canvas.width / 2 - x)

            const velocity = {
                x: Math.cos(angle) * 0.4,
                y: Math.sin(angle) * 0.4
            }

                gameState.current.prizes.push(new Prize(x, y, img, height, width, velocity))
                }, 10000); 
                
                return() => {
                    clearInterval(PrizeInterval )
                }
            }

        function funcForEnemy() {
            EnemyInterval = setInterval(() => {
            let x
            let y

            const radius = Math.random() * (40 - 10) + 10

            if(Math.random() < 0.5) {
                x = Math.random() < 0.5 ? 0 - radius : canvas.width + radius 
                y = Math.random() * canvas.height
            } else {
                x = Math.random() * canvas.width
                y = Math.random() < 0.5 ? 0 - radius : canvas.height + radius
            }

            const color = `rgb(${Math.random() * 255}, ${Math.random() * 255}, ${Math.random() * 255})`

            const angle = Math.atan2(canvas.height / 2 - y, canvas.width / 2 - x)

            let velocity

            if(gameState.current.ourScore <= 3000){
                velocity = {
                    x: Math.cos(angle) * 0.3,
                    y: Math.sin(angle) * 0.3
                }
            } else if(gameState.current.ourScore >= 3000 && gameState.current.ourScore <= 8000) {
                velocity = {
                    x: Math.cos(angle) * 0.5,
                    y: Math.sin(angle) * 0.5
                }
            } else if(gameState.current.ourScore >= 8000 && gameState.current.ourScore <= 12000) {
                velocity = {
                    x: Math.cos(angle) * 0.8,
                    y: Math.sin(angle) * 0.8
                }
            } else if(gameState.current.ourScore >= 12000) {
                velocity = {
                    x: Math.cos(angle) * 1,
                    y: Math.sin(angle) * 1
                }
            }

            gameState.current.enemies.push(new Enemy(x, y, radius, color, velocity))
            }, 3000);

            return() => {
            clearInterval(EnemyInterval)
            }
        }

        funcForEnemy()
        funcForPrize()
        }

        const shootForProjectiles = (event) => {
            const angle = Math.atan2(event.clientY - canvas.height / 2, event.clientX - canvas.width / 2)

            const velocity = {
                    x: Math.cos(angle) * 1,
                    y: Math.sin(angle) * 1
            }

            const radius = 6

            const color = 'white'

            gameState.current.projectiles.push(new Projectile(canvas.width / 2, canvas.height / 2 , radius, color, velocity))

            console.log(velocity)
        }

        const HandleChanging = (e) => {
            e.stopPropagation()

            gameState.current.ourScore = 0
            gameState.current.ourDiamondScore = 0
            gameState.current.combo = 0

            ResetGame()

            setScoreEl(0)
            setLastScore(0)
            setDiamondEl(0)
            setLastDiamondScore(0)
            setCombosEl(0)

            setIsModalWindow(false)

            funcForStart()
            StartSpawning()


            gmx.clearRect(0, 0, canvas.width, canvas.height)
        }

        startBtn.addEventListener('click', HandleChanging)

        window.addEventListener('click', shootForProjectiles)

        return() => {
            window.removeEventListener('click', shootForProjectiles)

            cancelAnimationFrame(startID)

            clearInterval(PrizeInterval)
            clearInterval(EnemyInterval)

            startBtn.removeEventListener('click', HandleChanging)
        }
    }, [])

    return(
        <div className="firstGame">
        <div className="main-block"><div className="scoreStorage"><span className="scoress">TOTAL SCORE: </span> <span className="ScorePoints" id="scoreEl">{scoreEl}</span></div><div className="diamondStorage"><span className="diamondss">DIAMOND: </span><span className="diamondScores" id="diamondEl">{diamondEl}</span></div><div className="comboStorage"><span className="comboss">COMBO: </span><span className="comboScores" id="comboEl">{combosEl}</span></div></div>
        <div className="aboveMenu" id="aboveMenu" style={{display: !isModalWindow ? 'none' : 'flex'}}>
            <h1 className="nameOfGame">GameForGamers</h1>
        
            <div className="startMenu">
                <div className="storageOfPoints">
                    <div>
                        <span className="scores" id="endScore">{lastScore}</span>
                        <p className="points">Points</p>
                    </div>

                    <div>
                        <span className="diamonds" id="endDiamondScore">{lastDiamondScore}</span>
                        <p className="points">Diamonds</p>
                    </div>
                </div>
            <button className="start" id="startGame">Start Game</button>
            </div>
        </div>
        <canvas ref={canvasRef}></canvas>
        </div>
    ) 
}