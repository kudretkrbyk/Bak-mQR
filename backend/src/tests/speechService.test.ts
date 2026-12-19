import {
  MockMaintenanceTextParser,
  structuredWork,
} from '../services/speechService.js'
import {
  normalizePhoneNumber,
  normalizeTurkishNumber,
} from '../normalizers/numberNormalizer.js'
import { correctAutomotiveTerms } from '../domain/automotiveVocabulary.js'
import { classifyTemporalSegment } from '../maintenance/temporalClassifier.js'

describe('maintenance voice parser', () => {
  it('extracts Turkish maintenance fields from a transcript', async () => {
    const result = await new MockMaintenanceTextParser().parse(
      '34 ABC 123 plaka, 126 bin kilometre, telefon 0532 123 45 67, motor yağı ve filtreler değiştirildi. Sonraki bakım 136 bin kilometre veya Mart 2027.',
    )

    expect(result).toMatchObject({
      plate: '34 ABC 123',
      mileage: 126000,
      phone: '05321234567',
      nextServiceMileage: 136000,
      nextServiceDate: '2027-03-01',
    })
    expect(result.completedWork?.toLocaleLowerCase('tr-TR')).toContain(
      'motor yağı',
    )
  })

  it('extracts customer names, spaced plates and work items', async () => {
    const result = await new MockMaintenanceTextParser().parse(
      '34 BD 85 52 plaka, müşteri adı Kudret Kırbıyık, 85 bin kilometre. Motor yağı ve yağ filtresi değiştirildi, fren balatası kontrol edildi. Sonraki bakımda hava filtresi ve fren diski değiştirilecek.',
    )

    expect(result).toMatchObject({
      plate: '34 BD 8552',
      optionalCustomerName: 'Kudret Kırbıyık',
      completedWorkItems: [
        'Motor yağı',
        'Yağ filtresi değiştirildi',
        'Fren balatası kontrol edildi',
      ],
      futureWorkItems: ['Hava filtresi', 'Fren diski değiştirilecek'],
    })
  })

  it('converts spoken Turkish mileage numbers', async () => {
    const result = await new MockMaintenanceTextParser().parse(
      '34 ABC 123 plaka, yüz yirmi altı bin kilometre. Sonraki bakım yüz otuz altı bin kilometre.',
    )

    expect(result.mileage).toBe(126000)
    expect(result.nextServiceMileage).toBe(136000)
  })

  it('normalizes common automotive transcription mistakes', async () => {
    const result = await new MockMaintenanceTextParser().parse(
      'Triger zinciri değiştirildi. Sonraki bakımda yağ filitresi kontrol edilecek.',
    )

    expect(result.completedWork).toContain('triger zinciri')
    expect(result.futureWork).toContain('yağ filtresi')
  })

  it('keeps metadata out of work item lists', () => {
    expect(
      structuredWork([
        'Araç plakası: 34 BD 8552',
        'Müşteri adı: Kudret Kırbıyık',
        'Motor yağı değiştirildi',
        'Telefon: 0532 123 45 67',
      ]),
    ).toBe('- Motor yağı değiştirildi')

    expect(
      structuredWork(
        ['Sonraki bakımda yapılacaklar', 'Fren balatası kontrol edilecek'],
        true,
      ),
    ).toBe('- Fren balatası kontrol edilecek')
    expect(structuredWork(['Fren balatası kontrol edilecek'])).toBe('')
  })

  it.each([
    ['yüz elli bir', 151],
    ['yüz elli bir bin', 151000],
    ['yüz elli bir bin iki yüz', 151200],
    ['beş bin', 5000],
  ])('normalizes spoken number %s', (input, expected) => {
    expect(normalizeTurkishNumber(input, 'ODOMETER').value).toBe(expected)
  })

  it('normalizes spoken phone digits without treating it as an odometer', () => {
    expect(
      normalizePhoneNumber('sıfır beş üç iki bir beş bir dört iki üç dört')
        .value,
    ).toBe('05321514234')
  })

  it.each([
    ['motor yağı değiştirildi', 'PERFORMED'],
    ['motor yağı değiştirilecek', 'NEXT_MAINTENANCE'],
    ['triger bir sonraki bakımda kontrol edilecek', 'NEXT_MAINTENANCE'],
    ['balatalar 5 bin daha gider', 'AMBIGUOUS'],
  ])('classifies %s as %s', (input, expected) => {
    expect(classifyTemporalSegment(input)).toBe(expected)
  })

  it('corrects domain typos and parses an end-to-end Turkish fixture', async () => {
    expect(correctAutomotiveTerms('tiriyer ve buci').text).toBe(
      'triger ve buji',
    )
    const result = await new MockMaintenanceTextParser().parse(
      'Ahmet Yılmaz, telefon sıfır beş üç iki bir beş bir dört iki üç dört. Araç yüz elli bir bin kilometrede. Motor yağı ve yağ filtresi değiştirildi. Bujiler değişti. Tiriyer kontrol edildi. Bir sonraki bakımda fren balataları değiştirilecek. Yüz altmış binde motor yağı tekrar değişecek.',
    )
    expect(result).toMatchObject({ phone: '05321514234', mileage: 151000 })
    expect(result.completedWork?.toLocaleLowerCase('tr-TR')).toContain('triger')
    expect(result.futureWork?.toLocaleLowerCase('tr-TR')).toContain(
      'fren balatası',
    )
    expect(result.nextServiceMileage).toBe(160000)
  })
})
