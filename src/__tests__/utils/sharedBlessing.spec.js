import { expect, it } from 'vitest'
import { makeBlessingLink, readBlessing } from '../../utils/sharedBlessing.js'

const base = 'https://example.test/fireworks/'

it('保留部署路径和祝福的中文、表情、换行及特殊字符', () => {
  const text = '<b>新年快乐</b> 🎆\n& + # %'
  const link = makeBlessingLink(base + '?old=1#previous', ' 小明 🎉 ', text)
  expect(new window.URL(link).pathname).toBe('/fireworks/')
  expect(link).not.toContain('old=')
  expect(readBlessing(link)).toEqual({ name: '小明 🎉', message: text })
})

it('限制 Unicode 字符数量并忽略空值和重复参数', () => {
  const link = makeBlessingLink(base, '🎆'.repeat(25), '🧨'.repeat(101))
  expect(readBlessing(link)).toEqual({ name: '🎆'.repeat(24), message: '🧨'.repeat(100) })
  expect(readBlessing(base + '?from=alone')).toBeNull()
  expect(readBlessing(base + '?wish=%20')).toBeNull()
  expect(readBlessing(base + '?wish=a&wish=b')).toBeNull()
  expect(makeBlessingLink(base, '昵称', ' ')).toBe('')
})
