import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Camera, MessageCircle } from 'lucide-react'
import './App.css'

const currentYear = new Date().getFullYear()

const navigationItems = [
  { label: '홈', href: '/' },
  { label: '물품 둘러보기', href: '#items' },
  { label: '대여 목록', href: '/rentals' },
  { label: '물품 등록', href: '/items/new', className: 'site-nav__register' },
  { label: '로그인', href: '/login', className: 'site-nav__login' },
]

const itemCategories = ['전체', '공구', '캠핑', '전자기기', '생활용품'] as const
const distanceOptionsKm = [1, 2, 3, 4, 5] as const
type ItemCategory = (typeof itemCategories)[number]
type NeighborhoodItemCategory = Exclude<ItemCategory, '전체'>
type RentalStatus = '대여 가능' | '예약 가능' | '대여 중'

const readSearchFiltersFromUrl = () => {
  const searchParams = new URLSearchParams(window.location.search)
  const searchTerm = searchParams.get('q') ?? ''
  const categoryParam = searchParams.get('category')
  const distanceParam = searchParams.get('distance')

  return {
    searchTerm,
    appliedSearchTerm: searchParams.has('applied')
      ? searchParams.get('applied') ?? ''
      : searchTerm,
    selectedCategory:
      itemCategories.find((category) => category === categoryParam) ?? '전체',
    selectedDistanceKm:
      distanceOptionsKm.find((distance) => String(distance) === distanceParam) ?? 1,
  }
}

type NeighborhoodItem = {
  id: string
  name: string
  category: NeighborhoodItemCategory
  dailyRate: number
  status: RentalStatus
  distanceKm: number
  neighborhood: string
  description: string
  illustration: ReactNode
}

const itemStatusClassNames: Record<RentalStatus, string> = {
  '대여 가능': 'available',
  '예약 가능': 'reserved',
  '대여 중': 'rented',
}

const recommendedItems = [
  {
    name: '무선 전동 드릴',
    category: '공구',
    dailyRate: 5000,
    status: '대여 가능',
    statusClass: 'available',
    illustration: (
      <svg viewBox="0 0 320 240" aria-hidden="true">
        <rect width="320" height="240" fill="#e8f0e9" />
        <circle cx="250" cy="50" r="28" fill="#d5e5d8" />
        <path d="M92 101h106a13 13 0 0 1 13 13v37h-48l-13 34h-34l8-34H92a13 13 0 0 1-13-13v-24a13 13 0 0 1 13-13Z" fill="#2d6a4f" />
        <path d="M211 115h34v23h-34zM245 120h22v13h-22z" fill="#d69e2e" />
        <path d="M113 185h37l-6 28h-35z" fill="#1f2937" />
        <path d="M105 115h35v22h-35z" fill="#f5f1e8" />
        <path d="M84 213h175" stroke="#9bb9a1" strokeWidth="4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: '2인용 캠핑 텐트',
    category: '캠핑',
    dailyRate: 8000,
    status: '예약 가능',
    statusClass: 'reserved',
    illustration: (
      <svg viewBox="0 0 320 240" aria-hidden="true">
        <rect width="320" height="240" fill="#f5efe0" />
        <circle cx="252" cy="54" r="23" fill="#e9d99d" />
        <path d="M52 190 135 73l89 117H52Z" fill="#2d6a4f" />
        <path d="m135 73 89 117h-89V73Z" fill="#78a184" />
        <path d="m135 73 2 117h-48l46-117Z" fill="#f5f1e8" />
        <path d="M42 192h236" stroke="#b8a879" strokeWidth="4" strokeLinecap="round" />
        <path d="M80 203h24m113 0h24" stroke="#d69e2e" strokeWidth="4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: '블루투스 스피커',
    category: '전자기기',
    dailyRate: 3000,
    status: '대여 중',
    statusClass: 'rented',
    illustration: (
      <svg viewBox="0 0 320 240" aria-hidden="true">
        <rect width="320" height="240" fill="#eaf0f8" />
        <circle cx="68" cy="54" r="24" fill="#d5e2f2" />
        <rect x="91" y="58" width="138" height="132" rx="22" fill="#2563eb" />
        <rect x="104" y="72" width="112" height="103" rx="16" fill="#1f2937" />
        <circle cx="160" cy="124" r="34" fill="#e5e7eb" />
        <circle cx="160" cy="124" r="23" fill="#9ca3af" />
        <circle cx="160" cy="124" r="8" fill="#4b5563" />
        <circle cx="120" cy="183" r="4" fill="#dbeafe" />
        <circle cx="134" cy="183" r="4" fill="#dbeafe" />
        <path d="M86 207h148" stroke="#9bb1ce" strokeWidth="4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: '원목 협탁',
    category: '생활용품',
    dailyRate: 4000,
    status: '대여 가능',
    statusClass: 'available',
    illustration: (
      <svg viewBox="0 0 320 240" aria-hidden="true">
        <rect width="320" height="240" fill="#f4eae1" />
        <circle cx="250" cy="50" r="26" fill="#ead5c3" />
        <path d="M83 91h154v18H83z" fill="#a66b42" />
        <path d="M96 109h128v61H96z" fill="#c58b5c" />
        <path d="M106 170h12v38h-12zm96 0h12v38h-12z" fill="#805333" />
        <path d="M96 125h128" stroke="#a66b42" strokeWidth="3" />
        <circle cx="160" cy="145" r="4" fill="#f5f1e8" />
        <path d="M70 209h180" stroke="#c9a98e" strokeWidth="4" strokeLinecap="round" />
      </svg>
    ),
  },
]

const categoryIllustrations: Record<NeighborhoodItemCategory, ReactNode> = {
  공구: recommendedItems[0].illustration,
  캠핑: recommendedItems[1].illustration,
  전자기기: recommendedItems[2].illustration,
  생활용품: recommendedItems[3].illustration,
}

const neighborhoodItems: NeighborhoodItem[] = [
  {
    id: 'tool-drill',
    name: '무선 전동 드릴',
    category: '공구',
    description: '가구 조립과 간단한 수리에 쓸 수 있는 충전식 드릴입니다.',
    dailyRate: 5000,
    distanceKm: 0.3,
    status: '대여 가능',
    neighborhood: '중앙동',
    illustration: categoryIllustrations['공구'],
  },
  {
    id: 'camping-tent',
    name: '2인용 캠핑 텐트',
    category: '캠핑',
    description: '2~3인이 편하게 쉴 수 있는 방수 텐트입니다.',
    dailyRate: 8000,
    distanceKm: 0.8,
    status: '예약 가능',
    neighborhood: '햇살마을',
    illustration: categoryIllustrations['캠핑'],
  },
  {
    id: 'bluetooth-speaker',
    name: '블루투스 스피커',
    category: '전자기기',
    description: '피크닉이나 소규모 모임에 어울리는 휴대용 스피커입니다.',
    dailyRate: 3000,
    distanceKm: 0.6,
    status: '대여 중',
    neighborhood: '푸른마을',
    illustration: categoryIllustrations['전자기기'],
  },
  {
    id: 'wooden-nightstand',
    name: '원목 협탁',
    category: '생활용품',
    description: '침대 옆이나 소파 곁에 두기 좋은 작은 협탁입니다.',
    dailyRate: 4000,
    distanceKm: 0.4,
    status: '대여 가능',
    neighborhood: '중앙동',
    illustration: categoryIllustrations['생활용품'],
  },
  {
    id: 'impact-wrench',
    name: '임팩트 렌치',
    category: '공구',
    description: '자동차 정비와 단단한 볼트 작업에 유용합니다.',
    dailyRate: 6000,
    distanceKm: 1.4,
    status: '예약 가능',
    neighborhood: '새봄동',
    illustration: categoryIllustrations['공구'],
  },
  {
    id: 'electric-sander',
    name: '전동 샌더',
    category: '공구',
    description: '가구 표면을 매끄럽게 다듬을 때 사용하기 좋습니다.',
    dailyRate: 4500,
    distanceKm: 2.2,
    status: '대여 중',
    neighborhood: '푸른마을',
    illustration: categoryIllustrations['공구'],
  },
  {
    id: 'folding-ladder',
    name: '접이식 사다리',
    category: '공구',
    description: '가정에서 조명 교체나 높은 곳 정리에 활용하세요.',
    dailyRate: 3000,
    distanceKm: 3.6,
    status: '대여 가능',
    neighborhood: '햇살마을',
    illustration: categoryIllustrations['공구'],
  },
  {
    id: 'precision-toolkit',
    name: '정밀 공구 세트',
    category: '공구',
    description: '작은 전자제품과 안경 수리에 필요한 공구 모음입니다.',
    dailyRate: 2000,
    distanceKm: 4.7,
    status: '대여 가능',
    neighborhood: '새봄동',
    illustration: categoryIllustrations['공구'],
  },
  {
    id: 'camping-chair',
    name: '접이식 캠핑 의자',
    category: '캠핑',
    description: '가볍게 접어 차에 싣기 좋은 야외용 의자입니다.',
    dailyRate: 2000,
    distanceKm: 0.7,
    status: '대여 가능',
    neighborhood: '중앙동',
    illustration: categoryIllustrations['캠핑'],
  },
  {
    id: 'sleeping-bag',
    name: '사계절 침낭',
    category: '캠핑',
    description: '봄부터 가을까지 따뜻하게 사용할 수 있는 침낭입니다.',
    dailyRate: 1500,
    distanceKm: 1.3,
    status: '대여 중',
    neighborhood: '새봄동',
    illustration: categoryIllustrations['캠핑'],
  },
  {
    id: 'portable-stove',
    name: '휴대용 버너',
    category: '캠핑',
    description: '야외에서 간편하게 음식을 조리할 수 있습니다.',
    dailyRate: 2500,
    distanceKm: 2.5,
    status: '대여 가능',
    neighborhood: '푸른마을',
    illustration: categoryIllustrations['캠핑'],
  },
  {
    id: 'large-cooler',
    name: '대형 아이스박스',
    category: '캠핑',
    description: '가족 나들이에 필요한 음료와 식재료를 시원하게 보관하세요.',
    dailyRate: 3500,
    distanceKm: 4.1,
    status: '예약 가능',
    neighborhood: '햇살마을',
    illustration: categoryIllustrations['캠핑'],
  },
  {
    id: 'projector',
    name: '미니 빔 프로젝터',
    category: '전자기기',
    description: '집에서도 큰 화면으로 영화와 영상을 감상할 수 있습니다.',
    dailyRate: 10000,
    distanceKm: 0.9,
    status: '대여 가능',
    neighborhood: '새봄동',
    illustration: categoryIllustrations['전자기기'],
  },
  {
    id: 'mirrorless-camera',
    name: '미러리스 카메라',
    category: '전자기기',
    description: '여행과 가족 행사 사진 촬영에 적합한 카메라입니다.',
    dailyRate: 15000,
    distanceKm: 1.8,
    status: '예약 가능',
    neighborhood: '중앙동',
    illustration: categoryIllustrations['전자기기'],
  },
  {
    id: 'tablet',
    name: '태블릿 PC',
    category: '전자기기',
    description: '강의 시청이나 문서 확인에 편리한 태블릿입니다.',
    dailyRate: 8000,
    distanceKm: 3,
    status: '대여 가능',
    neighborhood: '햇살마을',
    illustration: categoryIllustrations['전자기기'],
  },
  {
    id: 'wireless-microphone',
    name: '무선 마이크 세트',
    category: '전자기기',
    description: '모임이나 행사에서 선명한 목소리를 전달해 줍니다.',
    dailyRate: 5000,
    distanceKm: 4.6,
    status: '대여 중',
    neighborhood: '푸른마을',
    illustration: categoryIllustrations['전자기기'],
  },
  {
    id: 'steam-iron',
    name: '스팀 다리미',
    category: '생활용품',
    description: '외출 전 옷의 주름을 빠르고 간편하게 펴 보세요.',
    dailyRate: 3000,
    distanceKm: 0.5,
    status: '대여 가능',
    neighborhood: '새봄동',
    illustration: categoryIllustrations['생활용품'],
  },
  {
    id: 'air-purifier',
    name: '공기청정기',
    category: '생활용품',
    description: '손님 방문이나 환절기에 실내 공기를 관리하세요.',
    dailyRate: 6000,
    distanceKm: 1.6,
    status: '대여 중',
    neighborhood: '중앙동',
    illustration: categoryIllustrations['생활용품'],
  },
  {
    id: 'folding-table',
    name: '접이식 테이블',
    category: '생활용품',
    description: '작업 공간이나 손님용 테이블이 필요할 때 유용합니다.',
    dailyRate: 2000,
    distanceKm: 2.8,
    status: '예약 가능',
    neighborhood: '푸른마을',
    illustration: categoryIllustrations['생활용품'],
  },
  {
    id: 'handheld-vacuum',
    name: '핸디 청소기',
    category: '생활용품',
    description: '차량이나 좁은 공간의 먼지를 간편하게 청소합니다.',
    dailyRate: 2500,
    distanceKm: 4.9,
    status: '대여 가능',
    neighborhood: '햇살마을',
    illustration: categoryIllustrations['생활용품'],
  },
]

function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuToggleRef = useRef<HTMLButtonElement>(null)
  const [initialSearchFilters] = useState(readSearchFiltersFromUrl)
  const [searchTerm, setSearchTerm] = useState(initialSearchFilters.searchTerm)
  const [appliedSearchTerm, setAppliedSearchTerm] = useState(
    initialSearchFilters.appliedSearchTerm,
  )
  const [selectedCategory, setSelectedCategory] = useState<ItemCategory>(
    initialSearchFilters.selectedCategory,
  )
  const [selectedDistanceKm, setSelectedDistanceKm] = useState<number>(
    initialSearchFilters.selectedDistanceKm,
  )

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search)

    if (searchTerm) {
      searchParams.set('q', searchTerm)
    } else {
      searchParams.delete('q')
    }

    if (appliedSearchTerm !== searchTerm) {
      searchParams.set('applied', appliedSearchTerm)
    } else {
      searchParams.delete('applied')
    }

    if (selectedCategory !== '전체') {
      searchParams.set('category', selectedCategory)
    } else {
      searchParams.delete('category')
    }

    if (selectedDistanceKm !== 1) {
      searchParams.set('distance', String(selectedDistanceKm))
    } else {
      searchParams.delete('distance')
    }

    const query = searchParams.toString()
    const nextUrl = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`
    window.history.replaceState(window.history.state, '', nextUrl)
  }, [searchTerm, appliedSearchTerm, selectedCategory, selectedDistanceKm])

  const normalizedSearchTerm = appliedSearchTerm.toLocaleLowerCase()
  const filteredNeighborhoodItems = neighborhoodItems.filter((item) => {
    const searchableText = `${item.name} ${item.description}`.toLocaleLowerCase()
    const matchesText = searchableText.includes(normalizedSearchTerm)
    const matchesCategory = selectedCategory === '전체' || item.category === selectedCategory
    const matchesDistance = item.distanceKm <= selectedDistanceKm

    return matchesText && matchesCategory && matchesDistance
  })

  return (
    <>
      <header className="site-header">
        <div
          className="site-header__inner"
          onKeyDown={(event) => {
            if (event.key === 'Escape' && isMenuOpen) {
              setIsMenuOpen(false)
              menuToggleRef.current?.focus()
            }
          }}
        >
          <a
            className="site-brand"
            href="/"
            aria-label="우리동네 물건 대여 홈"
            onClick={() => setIsMenuOpen(false)}
          >
            <span className="site-brand__mark" aria-hidden="true">
              <svg viewBox="0 0 32 32" fill="none">
                <path
                  d="M5 14.5 16 6l11 8.5v11a1.5 1.5 0 0 1-1.5 1.5h-19A1.5 1.5 0 0 1 5 25.5v-11Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <path
                  d="M12 27v-8h8v8M10 14h.01M16 14h.01M22 14h.01"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="site-brand__name">우리동네 물건 대여</span>
          </a>

          <div className="site-header__actions">
            <button
              ref={menuToggleRef}
              className="menu-toggle"
              type="button"
              aria-label={isMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
              aria-expanded={isMenuOpen}
              aria-controls="primary-navigation"
              onClick={() => setIsMenuOpen((open) => !open)}
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                {isMenuOpen ? (
                  <path
                    d="m6 6 12 12M18 6 6 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                ) : (
                  <path
                    d="M4 7h16M4 12h16M4 17h16"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                )}
              </svg>
            </button>
            <a className="site-nav__link site-nav__login site-mobile-login" href="/login">
              로그인
            </a>
          </div>

          <nav
            id="primary-navigation"
            className={`site-nav${isMenuOpen ? ' site-nav--open' : ''}`}
            aria-label="주요 메뉴"
          >
            {navigationItems.map(({ label, href, className = '' }) => (
              <a
                className={`site-nav__link ${className}`.trim()}
                href={href}
                key={label}
                onClick={() => setIsMenuOpen(false)}
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main>
        <section className="hero-section" aria-labelledby="hero-title">
          <div className="hero-section__inner">
            <div className="hero-copy">
              <h1 className="hero-copy__title" id="hero-title">
                필요한 물건,
                <br />
                우리 동네에서 빌려요.
              </h1>
              <p className="hero-copy__lead">필요한 물건을 가까이에서 찾으세요</p>
              <p className="hero-copy__description">
                <span>전동드릴, 캠핑용품, 생활 공구까지.</span>
                <span>
                  잠시 필요한 물건을 우리 동네에서 검색하고 예상 이용 금액을 확인해보세요.
                </span>
              </p>
              <a className="hero-cta" href="#items">
                물품 둘러보기
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M5 12h14m-6-6 6 6-6 6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            </div>

            <div className="hero-visual">
              <img
                className="hero-image"
                src="/hero-image.png"
                alt="우리 동네에서 대여할 수 있는 물품"
              />
            </div>
          </div>
        </section>

        <section className="recommended-section" aria-labelledby="recommended-title">
          <div className="recommended-section__inner">
            <div className="recommended-section__heading">
              <div>
                <h2 className="recommended-section__title" id="recommended-title">
                  추천 물품
                </h2>
                <p className="recommended-section__description">
                  우리 동네에서 많이 찾는 물건을 만나보세요.
                </p>
              </div>
            </div>

            <div className="recommended-grid">
              {recommendedItems.map((item) => (
                <article className="recommended-card" key={item.name}>
                  <div className="recommended-card__image">{item.illustration}</div>
                  <div className="recommended-card__content">
                    <p className="recommended-card__category">{item.category}</p>
                    <h3 className="recommended-card__name">{item.name}</h3>
                    <div className="recommended-card__footer">
                      <p className="recommended-card__price">
                        {item.dailyRate.toLocaleString('ko-KR')}
                        <span>원 / 일</span>
                      </p>
                      <span className={`item-status item-status--${item.statusClass}`}>
                        {item.status}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="item-search-section" aria-labelledby="item-search-title">
          <div className="item-search-section__inner">
            <h2 className="item-search-section__title" id="item-search-title">
              어떤 물건이 필요하세요?
            </h2>

            <form
              className="item-search-form"
              role="search"
              onSubmit={(event) => {
                event.preventDefault()
                setAppliedSearchTerm(searchTerm.trim())
              }}
            >
              <div className="item-search-form__input-row">
                <input
                  className="item-search-form__input"
                  type="search"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="찾는 물건 이름을 입력하세요."
                  aria-label="찾는 물건 이름"
                />
                <button className="item-search-form__submit" type="submit">
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="2" />
                    <path
                      d="m16 16 4 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                  검색
                </button>
              </div>

              <div className="item-search-form__filters">
                <div className="category-filter" role="group" aria-label="카테고리 선택">
                  {itemCategories.map((category) => (
                    <button
                      className={`category-filter__button${selectedCategory === category ? ' category-filter__button--selected' : ''}`}
                      type="button"
                      aria-pressed={selectedCategory === category}
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                <div className="item-search-form__filter-actions">
                  <label className="distance-filter" htmlFor="item-distance">
                    거리
                    <select
                      id="item-distance"
                      value={selectedDistanceKm}
                      onChange={(event) => setSelectedDistanceKm(Number(event.target.value))}
                    >
                      {distanceOptionsKm.map((distance) => (
                        <option value={distance} key={distance}>
                          {distance}km
                        </option>
                      ))}
                    </select>
                  </label>
                  <button
                    className="item-search-form__reset"
                    type="button"
                    onClick={() => {
                      setSearchTerm('')
                      setAppliedSearchTerm('')
                      setSelectedCategory('전체')
                      setSelectedDistanceKm(5)
                    }}
                  >
                    초기화
                  </button>
                </div>
              </div>
            </form>

          </div>
        </section>

        <section
          className="neighborhood-items-section"
          id="items"
          aria-labelledby="neighborhood-items-title"
        >
          <div className="neighborhood-items-section__inner">
            <div className="neighborhood-items-section__heading">
              <h2 className="neighborhood-items-section__title" id="neighborhood-items-title">
                우리 동네 물품
              </h2>
              <p className="neighborhood-items-section__count">
                검색 결과 <strong>{filteredNeighborhoodItems.length}</strong>개
              </p>
            </div>

            <div className="neighborhood-items-results" aria-live="polite">
              {neighborhoodItems.length === 0 ? (
                <p className="neighborhood-items-empty">등록된 물품이 없습니다.</p>
              ) : filteredNeighborhoodItems.length === 0 ? (
                <p className="neighborhood-items-empty">
                  검색 조건에 맞는 동네 물품이 없습니다.
                </p>
              ) : (
                <div className="neighborhood-items-grid">
                  {filteredNeighborhoodItems.map((item) => (
                    <article className="neighborhood-item-card" key={item.id}>
                      <div className="neighborhood-item-card__image">{item.illustration}</div>
                      <div className="neighborhood-item-card__content">
                        <div className="neighborhood-item-card__meta">
                          <span>
                            {item.category} · {item.neighborhood}
                          </span>
                          <span className="neighborhood-item-card__distance">
                            {item.distanceKm.toLocaleString('ko-KR')}km
                          </span>
                        </div>
                        <h3 className="neighborhood-item-card__name">{item.name}</h3>
                        <p className="neighborhood-item-card__description">{item.description}</p>
                        <div className="neighborhood-item-card__footer">
                          <p className="neighborhood-item-card__price">
                            {item.dailyRate.toLocaleString('ko-KR')}
                            <span>원 / 일</span>
                          </p>
                          <span
                            className={`item-status item-status--${itemStatusClassNames[item.status]}`}
                          >
                            {item.status}
                          </span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <div className="site-footer__brand">
            <a className="site-footer__name" href="/">
              우리동네 물건 대여
            </a>
            <p className="site-footer__description">이웃과 필요한 물건을 나누는 서비스</p>
          </div>

          <nav className="site-footer__quick-links" aria-label="바로가기">
            <h2 className="site-footer__heading">바로가기</h2>
            <div className="site-footer__social-links">
              <a
                className="site-footer__social-link"
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="인스타그램"
                title="인스타그램"
              >
                <Camera aria-hidden="true" size={28} strokeWidth={1.8} />
              </a>
              <a
                className="site-footer__social-link"
                href="https://pf.kakao.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="카카오채널"
                title="카카오채널"
              >
                <MessageCircle aria-hidden="true" size={28} strokeWidth={1.8} />
              </a>
            </div>
          </nav>

          <address className="site-footer__contact">
            <h2 className="site-footer__heading">연락처</h2>
            <p>주소: 대전광역시 서구 이웃마을로 12, 3층</p>
            <p>
              전화: <a href="tel:0426338976">042-633-8976</a>
            </p>
            <p>
              이메일: <a href="mailto:contect@kakai.com">contect@kakai.com</a>
            </p>
          </address>
        </div>
        <div className="site-footer__bottom">
          <p>© {currentYear} 우리동네 물건 대여</p>
        </div>
      </footer>
    </>
  )
}

export default App
