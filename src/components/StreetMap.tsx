"use client";

import dynamic from "next/dynamic";

export interface MapSpotItem {
  id: string;
  title: string;
  neighborhood: string;
  addressHint: string;
  lat: number;
  lng: number;
  wallType: string;
  locationPrecision: string;
  city: {
    slug: string;
    name: string;
  };
  posts: Array<{
    id: string;
    title: string;
    imageUrl: string;
    avgRating: number;
  }>;
}

export interface MapSponsorItem {
  id: string;
  name: string;
  category: string;
  address: string;
  lat: number | null;
  lng: number | null;
  city: {
    slug: string;
    name: string;
  };
}

export interface StreetMapProps {
  centerLat: number;
  centerLng: number;
  zoom?: number;
  spots: MapSpotItem[];
  sponsors?: MapSponsorItem[];
  selectedSpotId?: string | null;
  onSelectSpot?: (spotId: string) => void;
  pickerMode?: boolean;
  pickedCoords?: { lat: number; lng: number } | null;
  onPickCoords?: (coords: { lat: number; lng: number }) => void;
  heightClass?: string;
}

const DynamicLeafletStreetMap = dynamic(() => import("./LeafletStreetMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[320px] w-full items-center justify-center rounded-2xl border border-[#2B2B38] bg-[#0A0B14] text-xs font-semibold text-zinc-400">
      Loading interactive street map...
    </div>
  ),
});

export function StreetMap(props: StreetMapProps) {
  return <DynamicLeafletStreetMap {...props} />;
}
