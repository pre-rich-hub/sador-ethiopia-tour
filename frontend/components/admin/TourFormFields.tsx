'use client'

import { Card } from './Card'
import { Field } from './Field'
import type { Category, Destination, Tour } from '@/lib/admin/types'

export type TourFormState = {
  tourTitle: string
  days: string
  nights: string
  style: string
  season: string
  group: string
  teaser: string
  highlights: string
  places: string
  included: string
  excluded: string
  itinerary: string
  adultPrice: string
  childPrice: string
  tourDiscount: string
  tourRating: string
  tourReviews: string
  tourOverview: string
  tourMap: string
  ctaBandImageUrl: string
  isFeatured: boolean
}

type FieldKind = 'text' | 'number' | 'checkbox' | 'lines' | 'textarea' | 'url'

type TourField = {
  name: keyof TourFormState
  section: 'details' | 'content'
  label: string
  type?: FieldKind
  required?: boolean
  help?: string
  submit?: string
  encode?: (value: string) => string
}

function fromLines(value: string) {
  return value.split('\n').map((line) => line.trim()).filter(Boolean)
}

function toLines(value?: string[]) {
  return value?.length ? value.join('\n') : ''
}

const jsonLines = (value: string) => JSON.stringify(fromLines(value))

export const tourFields: TourField[] = [
  { name: 'tourTitle', section: 'details', label: 'Tour name', required: true },
  { name: 'days', section: 'details', label: 'Days', required: true },
  { name: 'nights', section: 'details', label: 'Nights', type: 'number', required: true },
  { name: 'style', section: 'details', label: 'Style', required: true },
  { name: 'season', section: 'details', label: 'Season', required: true },
  { name: 'group', section: 'details', label: 'Group size', required: true },
  { name: 'teaser', section: 'details', label: 'Teaser', type: 'textarea', required: true },
  { name: 'highlights', section: 'details', label: 'Highlights', type: 'lines', help: 'One per line.' },
  { name: 'places', section: 'details', label: 'Places', type: 'lines', required: true, help: 'One per line.' },
  { name: 'adultPrice', section: 'details', label: 'Adult price', type: 'number' },
  { name: 'childPrice', section: 'details', label: 'Child price', type: 'number' },
  { name: 'tourDiscount', section: 'details', label: 'Discount' },
  { name: 'tourRating', section: 'details', label: 'Rating', type: 'number' },
  { name: 'tourReviews', section: 'details', label: 'Review count', type: 'number' },
  { name: 'isFeatured', section: 'details', label: 'Featured', type: 'checkbox' },
  { name: 'tourOverview', section: 'content', label: 'Overview', type: 'textarea' },
  { name: 'included', section: 'content', label: 'Included', type: 'lines', submit: 'tourIncluded', encode: jsonLines },
  { name: 'excluded', section: 'content', label: 'Excluded', type: 'lines', submit: 'tourExcluded', encode: jsonLines },
  { name: 'itinerary', section: 'content', label: 'Itinerary', type: 'lines', submit: 'tourItinerary', help: 'One day or stop per line.', encode: jsonLines },
  { name: 'tourMap', section: 'content', label: 'Map URL', type: 'url' },
  { name: 'ctaBandImageUrl', section: 'content', label: 'CTA band image URL', type: 'url' },
]

export function emptyTourFormState(): TourFormState {
  return {
    tourTitle: '', days: '', nights: '', style: '', season: '', group: '', teaser: '',
    highlights: '', places: '', included: '', excluded: '', itinerary: '',
    adultPrice: '', childPrice: '', tourDiscount: '', tourRating: '0', tourReviews: '0',
    tourOverview: '', tourMap: '', ctaBandImageUrl: '', isFeatured: false,
  }
}

export function tourFormStateFromTour(tour: Tour): TourFormState {
  return {
    tourTitle: tour.name,
    days: tour.days ?? '',
    nights: String(tour.nights ?? ''),
    style: tour.style ?? '',
    season: tour.season ?? '',
    group: tour.group ?? '',
    teaser: tour.teaser ?? '',
    highlights: toLines(tour.highlights),
    places: toLines(tour.places),
    included: toLines(tour.included),
    excluded: toLines(tour.excluded),
    itinerary: toLines(tour.itinerary),
    adultPrice: String(tour.adultPrice ?? ''),
    childPrice: String(tour.childPrice ?? ''),
    tourDiscount: tour.discount ?? '',
    tourRating: String(tour.rating ?? 0),
    tourReviews: String(tour.noOfRates ?? 0),
    tourOverview: tour.overview ?? '',
    tourMap: tour.journeyMap ?? '',
    ctaBandImageUrl: tour.ctaBandImageUrl ?? '',
    isFeatured: tour.isFeatured,
  }
}

function SelectionList({
  name,
  label,
  options,
  value,
  onChange,
}: {
  name: string
  label: string
  options: { value: string; label: string }[]
  value: string[]
  onChange: (next: string[]) => void
}) {
  return (
    <fieldset className="rounded-2xl border border-line bg-sand/40 px-4 py-3">
      <legend className="kicker text-muted">{label}</legend>
      <div className="mt-2 grid max-h-48 gap-2 overflow-y-auto sm:grid-cols-2">
        {options.map((option) => (
          <label key={option.value} className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              name={name}
              value={option.value}
              checked={value.includes(option.value)}
              className="size-4 accent-[var(--sun)]"
              onChange={(event) => onChange(
                event.target.checked
                  ? [...value, option.value]
                  : value.filter((item) => item !== option.value),
              )}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function TourFields({
  editing,
  values,
  setValue,
  destinations,
  categories,
  selectedDestinations,
  setSelectedDestinations,
  selectedCategories,
  setSelectedCategories,
}: {
  editing: boolean
  values: TourFormState
  setValue: (name: keyof TourFormState, value: string | boolean) => void
  destinations: Destination[]
  categories: Category[]
  selectedDestinations: string[]
  setSelectedDestinations: (next: string[]) => void
  selectedCategories: string[]
  setSelectedCategories: (next: string[]) => void
}) {
  return (
    <>
      <Card title={editing ? 'Edit tour' : 'New tour'} description="Fields marked * are required.">
        <div className="grid gap-5 md:grid-cols-2">
          {tourFields.filter((field) => field.section === 'details').map((field) => (
            <div key={field.name} className={field.type === 'textarea' || field.type === 'lines' ? 'md:col-span-2' : undefined}>
              <Field
                name={field.name}
                label={field.label}
                type={field.type ?? 'text'}
                value={values[field.name]}
                required={field.required}
                help={field.help}
                onChange={field.type === 'checkbox' ? undefined : (value) => setValue(field.name, value)}
                onCheckedChange={field.type === 'checkbox' ? (value) => setValue(field.name, value) : undefined}
              />
            </div>
          ))}
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <SelectionList
            name="tourDestinations"
            label="Destinations"
            options={destinations.map((item) => ({ value: String(item.id), label: item.name }))}
            value={selectedDestinations}
            onChange={setSelectedDestinations}
          />
          <SelectionList
            name="tourCategories"
            label="Categories"
            options={categories.map((item) => ({ value: String(item.id), label: item.name }))}
            value={selectedCategories}
            onChange={setSelectedCategories}
          />
        </div>
      </Card>

      <Card title="Content" description="What visitors read on the tour page.">
        <div className="grid gap-5 md:grid-cols-2">
          {tourFields.filter((field) => field.section === 'content').map((field) => (
            <div key={field.name} className={field.type === 'textarea' || field.type === 'lines' ? 'md:col-span-2' : undefined}>
              <Field
                name={field.name}
                label={field.label}
                type={field.type ?? 'text'}
                value={values[field.name]}
                required={field.required}
                help={field.help}
                onChange={(value) => setValue(field.name, value)}
              />
            </div>
          ))}
        </div>
      </Card>
    </>
  )
}
