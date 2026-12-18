// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import App from './App'

const initialItemsWithinOneKm = [
  '무선 전동 드릴',
  '2인용 캠핑 텐트',
  '블루투스 스피커',
  '원목 협탁',
  '접이식 캠핑 의자',
  '미니 빔 프로젝터',
  '스팀 다리미',
]

const toolItemsWithinFiveKm = [
  '무선 전동 드릴',
  '임팩트 렌치',
  '전동 샌더',
  '접이식 사다리',
  '정밀 공구 세트',
]

const itemsWithinTwoKm = [
  '무선 전동 드릴',
  '2인용 캠핑 텐트',
  '블루투스 스피커',
  '원목 협탁',
  '임팩트 렌치',
  '접이식 캠핑 의자',
  '사계절 침낭',
  '미니 빔 프로젝터',
  '미러리스 카메라',
  '스팀 다리미',
  '공기청정기',
]

const allItems = [
  '무선 전동 드릴',
  '2인용 캠핑 텐트',
  '블루투스 스피커',
  '원목 협탁',
  '임팩트 렌치',
  '전동 샌더',
  '접이식 사다리',
  '정밀 공구 세트',
  '접이식 캠핑 의자',
  '사계절 침낭',
  '휴대용 버너',
  '대형 아이스박스',
  '미니 빔 프로젝터',
  '미러리스 카메라',
  '태블릿 PC',
  '무선 마이크 세트',
  '스팀 다리미',
  '공기청정기',
  '접이식 테이블',
  '핸디 청소기',
]

const renderApp = () => render(<App />)

const getVisibleItemNames = () => {
  const itemsRegion = screen.getByRole('region', { name: '우리 동네 물품' })

  return within(itemsRegion)
    .queryAllByRole('article')
    .map((article) => within(article).getByRole('heading', { level: 3 }).textContent ?? '')
}

const getSearchInput = () =>
  screen.getByRole('searchbox', { name: '찾는 물건 이름' }) as HTMLInputElement

const getDistanceSelect = () =>
  screen.getByRole('combobox', { name: '거리' }) as HTMLSelectElement

const submitSearch = () => {
  fireEvent.click(screen.getByRole('button', { name: '검색' }))
}

beforeEach(() => {
  window.history.replaceState({}, '', '/')
})

afterEach(() => {
  cleanup()
})

describe('App item search and filters', () => {
  it('CI-01 renders the initial list using the current 1km default', () => {
    renderApp()

    expect(getSearchInput().value).toBe('')
    expect(screen.getByRole('button', { name: '전체' }).getAttribute('aria-pressed')).toBe('true')
    expect(getDistanceSelect().value).toBe('1')
    expect(getVisibleItemNames()).toEqual(initialItemsWithinOneKm)
  })

  it('CI-02 filters items by the submitted search term', () => {
    renderApp()

    fireEvent.change(getSearchInput(), { target: { value: '드릴' } })
    submitSearch()

    expect(getVisibleItemNames()).toEqual(['무선 전동 드릴'])
  })

  it('CI-03 filters by category at 5km', () => {
    renderApp()

    fireEvent.change(getDistanceSelect(), { target: { value: '5' } })
    fireEvent.click(screen.getByRole('button', { name: '공구' }))

    expect(getVisibleItemNames()).toEqual(toolItemsWithinFiveKm)
  })

  it('CI-04 includes items at or below 1km and 2km boundaries', () => {
    renderApp()

    fireEvent.change(getDistanceSelect(), { target: { value: '1' } })
    expect(getVisibleItemNames()).toEqual(initialItemsWithinOneKm)

    fireEvent.change(getDistanceSelect(), { target: { value: '2' } })
    expect(getVisibleItemNames()).toEqual(itemsWithinTwoKm)
  })

  it('CI-05 requires the search term and category to match together', () => {
    renderApp()

    fireEvent.change(getDistanceSelect(), { target: { value: '5' } })
    fireEvent.change(getSearchInput(), { target: { value: '드릴' } })
    submitSearch()
    fireEvent.click(screen.getByRole('button', { name: '캠핑' }))

    expect(getVisibleItemNames()).toEqual([])
    expect(screen.getByText('검색 조건에 맞는 동네 물품이 없습니다.')).toBeTruthy()
  })

  it('CI-06 handles whitespace as an empty search and unknown terms as no results', () => {
    renderApp()

    fireEvent.change(getSearchInput(), { target: { value: '   ' } })
    submitSearch()
    expect(getVisibleItemNames()).toEqual(initialItemsWithinOneKm)
    expect(screen.queryByText('검색 조건에 맞는 동네 물품이 없습니다.')).toBeNull()

    fireEvent.change(getSearchInput(), { target: { value: '존재하지않는물건' } })
    submitSearch()
    expect(getVisibleItemNames()).toEqual([])
    expect(screen.getByText('검색 조건에 맞는 동네 물품이 없습니다.')).toBeTruthy()
  })

  it('CI-07 returns only items matching search, category, and distance', () => {
    renderApp()

    fireEvent.change(getDistanceSelect(), { target: { value: '1' } })
    fireEvent.change(getSearchInput(), { target: { value: '드릴' } })
    submitSearch()
    fireEvent.click(screen.getByRole('button', { name: '공구' }))

    expect(getVisibleItemNames()).toEqual(['무선 전동 드릴'])
  })

  it('CI-08 resets all filters and restores the 5km list', () => {
    renderApp()

    fireEvent.change(getDistanceSelect(), { target: { value: '2' } })
    fireEvent.change(getSearchInput(), { target: { value: '드릴' } })
    submitSearch()
    fireEvent.click(screen.getByRole('button', { name: '공구' }))
    fireEvent.click(screen.getByRole('button', { name: '초기화' }))

    expect(getSearchInput().value).toBe('')
    expect(screen.getByRole('button', { name: '전체' }).getAttribute('aria-pressed')).toBe('true')
    expect(getDistanceSelect().value).toBe('5')
    expect(getVisibleItemNames()).toEqual(allItems)
  })
})
