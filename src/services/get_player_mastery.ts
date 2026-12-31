import prisma from "@/lib/prisma";
import { isValidPlayerInfo } from "@/lib/utils";

// This function should never update existing mastery, only grab it 
// or create new. 
interface RiotMastery {
    puuid: string;
    championId: number;
    championLevel: number;
    championPoints: number;
    lastPlayTime: number;
    championPointsSinceLastLevel: number;
    championPointsUntilNextLevel: number;
    markRequiredForNextLevel: number;
    tokensEarned: number;
    championSeasonMilestone: number;
}




export async function getPlayerMastery(params: {gameName: string, tagLine: string, region: string }){
    const {gameName, tagLine, region} = params

    if (typeof gameName !== 'string' || typeof tagLine !== 'string' || typeof region !== 'string') {
        return {
            status: 400,
            body: { error: 'Game name, tag line, and platform must be strings' },
        };
    }
    const inputGameName = gameName.trim()
    const inputTagLine = tagLine.trim()
    const inputPlatform = region.trim().toLowerCase()

    const apiKey = process.env.RIOT_API_KEY;


    const checkValidInput = isValidPlayerInfo(inputGameName, inputTagLine, inputPlatform)
    if (checkValidInput.ok === false){
        return {
            status: checkValidInput.status,
            body: checkValidInput.body
        }
    }
    let player;
    try{
        player = await prisma.player.findUnique({
            where: {
                gameName_tagLine_Region: { 
                    gameName: inputGameName,
                    tagLine: inputTagLine,
                    Region: inputPlatform,
                },
            },
        })
        if (!player){
            return{
                status: 404,
                body: {error: 'Player not found'}
            }
        }

        const mastery = await prisma.mastery.findMany({
            where: {
                puuid: player.puuid
            },
            orderBy: {
                championPoints: "desc",
            },
            take: 5
        })
        if (mastery.length > 0){
            return {
                status: 200,
                body: {mastery}
            }
        }
    } catch {
        return {
            status: 500,
            body: {error: 'a db error occurred'}
        }
    }

    if (!apiKey) {
        console.error('API key is missing');
        return {
            status: 500,
            body: { error: 'API key is missing' },
        };
    }
    let masteryData: RiotMastery[];
    try{
        const url = `https://${inputPlatform}.api.riotgames.com/lol/champion-mastery/v4/champion-masteries/by-puuid/${player.puuid}`
        const requestOptions = {
            method: 'GET',
            headers: {
                'X-Riot-Token': apiKey,
                'Content-Type': 'application/json',
            },
        }

        const riotResponse = await fetch(url, requestOptions);
        if (!riotResponse.ok){
            return {
                status: riotResponse.status,
                body: { error: 'failed to fetch data from external api'},
            };
        }

        masteryData = await riotResponse.json();
    } catch{
        return {
            status: 500,
            body: {error: 'riot error'},
        }
    }
    
    const formattedMastery = masteryData.map((mastery: RiotMastery) => ({
        puuid: mastery.puuid,
        championId: mastery.championId,
        championLevel: mastery.championLevel,
        championPoints: mastery.championPoints,
        lastPlayTime: new Date(mastery.lastPlayTime),
        pointsSinceLastLevel: mastery.championPointsSinceLastLevel,
        pointsUntilNextLevel: mastery.championPointsUntilNextLevel,
        marksRequired: mastery.markRequiredForNextLevel,
        marksEarned: mastery.tokensEarned,
        seasonMilestone: mastery.championSeasonMilestone,
    }));

    try {
        await prisma.mastery.createMany({
            data: formattedMastery
        });

        const mastery = await prisma.mastery.findMany({
            where: {
                puuid: player.puuid
            },
            orderBy: {
                championPoints: "desc",
            },
            take: 5
        })

        return {
            status: 200,
            body: {mastery}
        }
    } catch {
        return {
            status: 500,
            body: {error: 'db error'},
        }
    }

}