"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Eye, Lock, Key, Check, AlertCircle } from "lucide-react"
import { useState, useEffect } from "react"
import { InstagramLoading } from "./instagram-loading"
import { ProfileConfirmation } from "./profile-confirmation"
import { InstagramFeed } from "./instagram-feed"
import Image from "next/image"

function getDayOfWeek(): string {
  const days = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"]
  return days[new Date().getDay()]
}

interface PreviousSearch {
  username: string
  profilePicUrl: string
  fullName: string
}

export function HeroSection() {
  const [username, setUsername] = useState("")
  const [showInput, setShowInput] = useState(false)
  const [showLoading, setShowLoading] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [showFeed, setShowFeed] = useState(false)
  const [profileData, setProfileData] = useState<any>(null)
  const [userProfileData, setUserProfileData] = useState<any>(null)
  const [currentDay, setCurrentDay] = useState("")
  const [showLimitReached, setShowLimitReached] = useState(false)
  const [previousSearch, setPreviousSearch] = useState<PreviousSearch | null>(null)

  const [displayedTitle, setDisplayedTitle] = useState("")
  const [displayedSubtitle, setDisplayedSubtitle] = useState("")
  const [titleComplete, setTitleComplete] = useState(false)
  const [profileCount, setProfileCount] = useState(81716)

  const fullTitle = "O que seu Cônjuge faz quando está no Instagram?"
  const fullSubtitle = "Descubra a verdade sobre qualquer pessoa, acessando o instagram dela!"

  useEffect(() => {
    setCurrentDay(getDayOfWeek())
    const savedSearch = localStorage.getItem("instacheck_previous_search")
    if (savedSearch) {
      setPreviousSearch(JSON.parse(savedSearch))
    }
  }, [])

  useEffect(() => {
    if (displayedTitle.length < fullTitle.length) {
      const timeout = setTimeout(() => {
        setDisplayedTitle(fullTitle.slice(0, displayedTitle.length + 1))
      }, 50)
      return () => clearTimeout(timeout)
    } else {
      setTitleComplete(true)
    }
  }, [displayedTitle])

  useEffect(() => {
    if (titleComplete && displayedSubtitle.length < fullSubtitle.length) {
      const timeout = setTimeout(() => {
        setDisplayedSubtitle(fullSubtitle.slice(0, displayedSubtitle.length + 1))
      }, 30)
      return () => clearTimeout(timeout)
    }
  }, [titleComplete, displayedSubtitle])

  useEffect(() => {
    const interval = setInterval(() => {
      // Oscila entre -50 e +50 do valor base
      const variation = Math.floor(Math.random() * 100) - 50
      setProfileCount(81716 + variation)
    }, 100)
    return () => clearInterval(interval)
  }, [])

  const renderTitle = () => {
    const conjugeStart = fullTitle.indexOf("Cônjuge")
    const conjugeEnd = conjugeStart + "Cônjuge".length

    return (
      <>
        {displayedTitle.slice(0, conjugeStart)}
        <span className="text-purple-500">
          {displayedTitle.slice(conjugeStart, Math.min(displayedTitle.length, conjugeEnd))}
        </span>
        {displayedTitle.slice(conjugeEnd)}
        <span className="animate-pulse">|</span>
      </>
    )
  }

  const renderSubtitle = () => {
    const qualquerStart = fullSubtitle.indexOf("qualquer pessoa")
    const qualquerEnd = qualquerStart + "qualquer pessoa".length

    return (
      <>
        {displayedSubtitle.slice(0, qualquerStart)}
        <span className="font-semibold text-white">
          {displayedSubtitle.slice(qualquerStart, Math.min(displayedSubtitle.length, qualquerEnd))}
        </span>
        {displayedSubtitle.slice(qualquerEnd)}
        {displayedSubtitle.length < fullSubtitle.length && <span className="animate-pulse">|</span>}
      </>
    )
  }

  const handleSpyClick = async () => {
    if (!showInput) {
      setShowInput(true)
      return
    }

    if (!username.trim()) {
      return
    }

    setShowLoading(true)

    try {
      const [profileResponse, postsResponse] = await Promise.all([
        fetch("https://instagram120.p.rapidapi.com/api/instagram/profile", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-rapidapi-host": "instagram120.p.rapidapi.com",
            "x-rapidapi-key": "42865ce77amsh6b3ec8ac168e4c3p1ae1b6jsndc1ea20ce2d0",
          },
          body: JSON.stringify({
            username: username,
          }),
        }),
        fetch("https://instagram120.p.rapidapi.com/api/instagram/posts", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-rapidapi-host": "instagram120.p.rapidapi.com",
            "x-rapidapi-key": "42865ce77amsh6b3ec8ac168e4c3p1ae1b6jsndc1ea20ce2d0",
          },
          body: JSON.stringify({
            username: username,
            maxId: "",
          }),
        }),
      ])

      const profileDataResult = await profileResponse.json()
      const postsDataResult = await postsResponse.json()

      setUserProfileData(profileDataResult)
      setProfileData(postsDataResult)
    } catch (error) {
      console.error("[v0] API Error:", error)
    }
  }

  const handleLoadingConfirm = () => {
    setShowLoading(false)
    setShowConfirmation(true)
  }

  const handleCorrect = () => {
    setShowConfirmation(false)
    setShowLoading(false)
    setShowInput(true)
  }

  const handleConfirm = () => {
    const profile = userProfileData?.result || userProfileData
    const searchData: PreviousSearch = {
      username: username,
      profilePicUrl: profile?.profile_pic_url_hd || profile?.profile_pic_url || "/placeholder.svg",
      fullName: profile?.full_name || username,
    }
    localStorage.setItem("instacheck_previous_search", JSON.stringify(searchData))

    setShowConfirmation(false)
    setShowFeed(true)
  }

  if (showLimitReached && previousSearch) {
    const proxyProfilePic = previousSearch.profilePicUrl?.includes("instagram")
      ? `https://wsrv.nl/?url=${encodeURIComponent(previousSearch.profilePicUrl)}&w=150&h=150&fit=cover`
      : previousSearch.profilePicUrl

    return (
      <section className="relative min-h-screen flex items-center justify-center px-4 py-20">
        <div className="max-w-md w-full">
          <div className="bg-zinc-900/95 backdrop-blur-sm border border-zinc-800 rounded-3xl p-8">
            {/* Foto do perfil com borda gradiente */}
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-tr from-green-500 via-purple-500 to-pink-500">
                  <div className="w-full h-full rounded-full overflow-hidden bg-zinc-900 p-1">
                    <Image
                      src={proxyProfilePic || "/placeholder.svg"}
                      alt={previousSearch.username}
                      width={120}
                      height={120}
                      className="w-full h-full object-cover rounded-full"
                      unoptimized
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Título Limite Atingido */}
            <div className="flex items-center justify-center gap-2 mb-4">
              <AlertCircle className="w-6 h-6 text-red-500" />
              <h2 className="text-2xl font-bold text-red-500">Limite Atingido</h2>
            </div>

            {/* Texto explicativo */}
            <p className="text-center text-gray-300 mb-2">
              Você já utilizou sua <span className="font-bold text-white">pesquisa gratuita</span>
            </p>
            <p className="text-center text-gray-300 mb-6">
              para espionar <span className="text-purple-500 font-semibold">@{previousSearch.username}</span>
            </p>

            {/* Texto sobre acesso VIP */}
            <p className="text-center text-gray-400 mb-6">
              Adquira o <span className="font-bold text-white">acesso VIP</span> e tenha acesso ao instagram completo
              agora mesmo!
            </p>

            {/* Botão Desbloquear */}
            <Button
              onClick={() => {
                window.location.href = "https://pay.mycheckoutt.com/01997889-d90f-7176-b1ad-330b2aadd114?ref="
              }}
              className="w-full h-14 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-700 hover:to-purple-600 text-white text-lg font-semibold rounded-2xl mb-4 flex items-center justify-center gap-2"
            >
              <Lock className="w-5 h-5" />
              Desbloquear Acesso VIP
            </Button>

            {/* Aviso de identidade comprometida */}
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
              <p className="text-center text-red-400 text-sm">
                <span className="font-bold">Sua identidade está comprometida!</span> {previousSearch.fullName} pode ser
                avisado sobre sua espionagem, somente membros VIP's tem sigilo preservado nas espionagens.
              </p>
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (showFeed && profileData) {
    const profile = userProfileData?.result || userProfileData

    const enrichedProfileData = {
      ...profileData,
      username: username,
      fullName: profile?.full_name || username,
      profilePicUrl: profile?.profile_pic_url_hd || profile?.profile_pic_url || "/placeholder.svg",
      biography: profile?.biography || "",
      followersCount: profile?.follower_count || profile?.edge_followed_by?.count || 0,
      followingCount: profile?.following_count || profile?.edge_follow?.count || 0,
      postsCount:
        profile?.media_count || profile?.edge_owner_to_timeline_media?.count || profileData.result?.edges?.length || 0,
    }

    return <InstagramFeed profileData={enrichedProfileData} username={username} />
  }

  if (showConfirmation && profileData) {
    const profile = userProfileData?.result || userProfileData

    return (
      <ProfileConfirmation
        profileData={{
          username: username,
          fullName: profile?.full_name || username,
          profilePicUrl: profile?.profile_pic_url_hd || profile?.profile_pic_url || "/placeholder.svg",
          postsCount: profile?.media_count || profile?.edge_owner_to_timeline_media?.count || 0,
          followersCount: profile?.follower_count || profile?.edge_followed_by?.count || 0,
          followingCount: profile?.following_count || profile?.edge_follow?.count || 0,
          biography: profile?.biography || "",
        }}
        onCorrect={handleCorrect}
        onConfirm={handleConfirm}
      />
    )
  }

  if (showLoading) {
    return <InstagramLoading username={username} onConfirm={handleLoadingConfirm} />
  }

  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 py-20">
      <div className="max-w-2xl w-full">
        <div className="bg-black/40 backdrop-blur-sm border border-white/10 rounded-3xl p-8 md:p-12">
          <div className="flex justify-center mb-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-purple-800 flex items-center justify-center border-2 border-purple-400">
                <Eye className="w-6 h-6 text-white" />
              </div>
              <div className="text-2xl font-bold">
                <span className="text-white">INSTACHECK</span>
                <span className="text-purple-500">.AI</span>
              </div>
            </div>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-center text-white mb-6 leading-tight min-h-[80px]">
            {renderTitle()}
          </h1>

          {!showInput ? (
            <p className="text-gray-400 text-center mb-8 text-lg min-h-[56px]">
              {titleComplete ? renderSubtitle() : ""}
            </p>
          ) : (
            <div className="mb-8">
              <p className="text-gray-400 text-center mb-6 text-base">
                Digite o nome de usuário da pessoa a ser espionada, sem o arroba "@"
              </p>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-500 text-lg font-mono">@</span>
                <Input
                  type="text"
                  placeholder="Ex: nomedoconjuge_10"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-transparent border-gray-700 text-white pl-8 h-12 text-base placeholder:text-gray-600"
                />
              </div>
            </div>
          )}

          <Button
            onClick={handleSpyClick}
            className="w-full h-14 bg-purple-600 hover:bg-purple-700 text-white text-lg font-semibold rounded-2xl mb-8 flex items-center justify-center gap-2"
          >
            <Eye className="w-5 h-5" />
            Espionar Agora
          </Button>

          <div className="flex items-center justify-center gap-6 mb-8 flex-wrap">
            <div className="flex items-center gap-2 text-gray-300 text-sm">
              <Lock className="w-4 h-4 text-purple-500" />
              <span>100% Anônimo</span>
            </div>
            <div className="flex items-center gap-2 text-gray-300 text-sm">
              <Key className="w-4 h-4 text-purple-500" />
              <span>Sem Senha</span>
            </div>
            <div className="flex items-center gap-2 text-gray-300 text-sm">
              <Check className="w-4 h-4 text-purple-500" />
              <span>Teste Grátis</span>
            </div>
          </div>
        </div>

        <div className="text-center mt-6">
          <p className="text-gray-400 text-sm">
            <span className="text-purple-500 font-semibold">+{profileCount.toLocaleString("pt-BR")}</span> perfis
            analisados hoje ({currentDay || "..."})
          </p>
        </div>
      </div>
    </section>
  )
}
