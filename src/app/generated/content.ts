export interface Blog {
  title: string;
  brief: string;
  url: string;
  cover?: {
    url: string;
    alt: string;
    width?: number;
    height?: number;
  };
  author: {
    name: string;
    photoUrl?: string;
  };
  publishedAt: string;
  readMinutes?: number;
  tags?: string[];
  pinned: boolean;
  source: 'hashnode';
  updatedAt?: string;
}

export interface BundleEvent {
  schemaVersion: 3;
  generatedAt: string;
  sourceVersions: {
    [k: string]: number;
  };
  event: {
    type:
      | 'devfest'
      | 'io-extended'
      | 'build-with-ai'
      | 'cloud'
      | 'meetup'
      | 'workshop'
      | 'study-jam'
      | 'other';
    title: string;
    tagline?: string;
    summary?: string;
    description?: string;
    highlight?: string;
    techStack?: string[];
    tags?: string[];
    timeZone: string;
    startAt: string;
    endAt: string;
    online?: boolean;
    registration: {
      url?: string;
      opensAt?: string;
      closesAt?: string;
    };
    calls: {
      speakers?: {
        url?: string;
        open: boolean;
      };
      sponsors?: {
        url?: string;
        open: boolean;
      };
      partners?: {
        url?: string;
        open: boolean;
      };
    };
    venue?: {
      name: string;
      address?: string;
      geo?: {
        lat: number;
        lng: number;
      };
      mapsUrl?: string;
      embedUrl?: string;
      image?: {
        url: string;
        alt: string;
        width?: number;
        height?: number;
      };
    };
    banner?: {
      url: string;
      alt: string;
      width?: number;
      height?: number;
      variants?: {
        long?: {
          url: string;
          alt: string;
          width?: number;
          height?: number;
        };
        square?: {
          url: string;
          alt: string;
          width?: number;
          height?: number;
        };
      };
    };
    thumbnail?: {
      url: string;
      alt: string;
      width?: number;
      height?: number;
    };
    badges?: {
      url: string;
      alt: string;
      width?: number;
      height?: number;
    }[];
    perks?: string[];
    notes?: string[];
    tracks: {
      id: string;
      label: string;
      color: string;
      frame?: {
        url: string;
        alt: string;
        width?: number;
        height?: number;
      };
      order: number;
    }[];
    speakerFrameDefault?: {
      url: string;
      alt: string;
      width?: number;
      height?: number;
    };
    sections: {
      schedule: boolean;
      speakers: boolean;
      sponsors: boolean;
      partners: boolean;
      faqs: boolean;
      perks: boolean;
      notes: boolean;
      registration: boolean;
    };
    recap?: {
      attendees?: number;
      sessions?: number;
      photosUrl?: string;
      videoUrl?: string;
    };
    nav?: {
      show: boolean;
      label?: string;
      order: number;
    };
    id: string;
  };
  sessions: {
    id: string;
    title: string;
    description?: string;
    type:
      | 'keynote'
      | 'talk'
      | 'workshop'
      | 'panel'
      | 'lightning'
      | 'break'
      | 'registration'
      | 'networking'
      | 'other';
    startAt: string;
    endAt: string;
    trackId?: string;
    speakerIds: string[];
    room?: string;
    level?: 'beginner' | 'intermediate' | 'advanced';
    slidesUrl?: string;
    videoUrl?: string;
    order: number;
    speakers: {
      id: string;
      name: string;
      headline?: string;
      photo?: {
        url: string;
        alt: string;
        width?: number;
        height?: number;
      };
    }[];
  }[];
  speakers: {
    id: string;
    name: string;
    headline?: string;
    company?: string;
    bio?: string;
    photo?: {
      url: string;
      alt: string;
      width?: number;
      height?: number;
    };
    trackId?: string;
    links?: {
      website?: string;
      github?: string;
      linkedin?: string;
      x?: string;
      instagram?: string;
      facebook?: string;
      youtube?: string;
      medium?: string;
    };
    order: number;
    sessionIds: string[];
  }[];
  sponsors: {
    id: string;
    name: string;
    tier: 'platinum' | 'gold' | 'silver' | 'bronze' | 'community' | 'venue' | 'media';
    logo: {
      url: string;
      alt: string;
      width?: number;
      height?: number;
    };
    url?: string;
    order: number;
  }[];
  partners: {
    id: string;
    name: string;
    logo: {
      url: string;
      alt: string;
      width?: number;
      height?: number;
    };
    url?: string;
    order: number;
  }[];
  faqs: {
    id: string;
    question: string;
    answer: string;
    order: number;
  }[];
  showcase: {
    id: string;
    title: string;
    summary: string;
    body?: string;
    /**
     * @minItems 1
     * @maxItems 8
     */
    team: {
      name: string;
      links?: {
        website?: string;
        github?: string;
        linkedin?: string;
        x?: string;
        instagram?: string;
        facebook?: string;
        youtube?: string;
        medium?: string;
      };
    }[];
    links?: {
      repo?: string;
      demo?: string;
      video?: string;
    };
    /**
     * @maxItems 5
     */
    images?: {
      url: string;
      alt: string;
      width?: number;
      height?: number;
    }[];
    tags?: string[];
    edition?: number;
    eventId?: string;
    featured: boolean;
    order: number;
  }[];
  modules: {
    id: string;
    type: 'cards' | 'gallery' | 'links' | 'richText' | 'showcase' | 'blogs';
    title: string;
    subtitle?: string;
    icon?: string;
    eventId?: string;
    source:
      | {
          kind: 'items';
        }
      | {
          kind: 'inline';
          body: string;
        }
      | {
          kind: 'showcase';
          edition?: number;
          featuredOnly?: boolean;
          limit?: number;
        }
      | {
          kind: 'blogs';
          limit?: number;
          tag?: string;
        };
    placement: {
      app: {
        slot: 'homeCard' | 'eventSection' | 'aboutSection' | 'tab' | 'none';
        order: number;
      };
      web: {
        slot: 'page' | 'homeSection' | 'eventSection' | 'none';
        order: number;
        path?: string;
      };
    };
    minAppBuild?: number;
    enabled: boolean;
    items?: (
      | {
          id: string;
          order: number;
          title: string;
          body?: string;
          image?: {
            url: string;
            alt: string;
            width?: number;
            height?: number;
          };
          url?: string;
          tags?: string[];
        }
      | {
          id: string;
          order: number;
          image: {
            url: string;
            alt: string;
            width?: number;
            height?: number;
          };
          caption?: string;
        }
      | {
          id: string;
          order: number;
          label: string;
          url: string;
          description?: string;
          icon?: string;
        }
    )[];
  }[];
}

export interface BundleEvents {
  schemaVersion: 3;
  generatedAt: string;
  sourceVersions: {
    [k: string]: number;
  };
  items: {
    id: string;
    type:
      | 'devfest'
      | 'io-extended'
      | 'build-with-ai'
      | 'cloud'
      | 'meetup'
      | 'workshop'
      | 'study-jam'
      | 'other';
    title: string;
    tagline?: string;
    summary?: string;
    highlight?: string;
    tags?: string[];
    timeZone: string;
    startAt: string;
    endAt: string;
    online?: boolean;
    registration: {
      url?: string;
      opensAt?: string;
      closesAt?: string;
    };
    banner?: {
      url: string;
      alt: string;
      width?: number;
      height?: number;
      variants?: {
        long?: {
          url: string;
          alt: string;
          width?: number;
          height?: number;
        };
        square?: {
          url: string;
          alt: string;
          width?: number;
          height?: number;
        };
      };
    };
    thumbnail?: {
      url: string;
      alt: string;
      width?: number;
      height?: number;
    };
    venue?: {
      name: string;
      address?: string;
    };
    speakerCount: number;
  }[];
}

export interface BundleSite {
  schemaVersion: 3;
  generatedAt: string;
  sourceVersions: {
    [k: string]: number;
  };
  site: {
    schemaVersion: 3;
    name: string;
    tagline?: string;
    description: string;
    email: string;
    joinUrl: string;
    links: {
      website?: string;
      github?: string;
      linkedin?: string;
      x?: string;
      instagram?: string;
      facebook?: string;
      youtube?: string;
      medium?: string;
    };
    region?: string;
    appLinks?: {
      android?: string;
      ios?: string;
    };
    featuredEventId?: string;
    eventMode: 'auto' | 'on' | 'off';
    eventModeLeadDays?: number;
    sections: {
      team: boolean;
      events: boolean;
      testimonials: boolean;
      faqs: boolean;
      blogs: boolean;
      showcase: boolean;
      pastEvents: boolean;
    };
  };
  nav: {
    eventId: string;
    label: string;
    path: string;
  }[];
  featured: {
    event: {
      type:
        | 'devfest'
        | 'io-extended'
        | 'build-with-ai'
        | 'cloud'
        | 'meetup'
        | 'workshop'
        | 'study-jam'
        | 'other';
      title: string;
      tagline?: string;
      summary?: string;
      description?: string;
      highlight?: string;
      techStack?: string[];
      tags?: string[];
      timeZone: string;
      startAt: string;
      endAt: string;
      online?: boolean;
      registration: {
        url?: string;
        opensAt?: string;
        closesAt?: string;
      };
      calls: {
        speakers?: {
          url?: string;
          open: boolean;
        };
        sponsors?: {
          url?: string;
          open: boolean;
        };
        partners?: {
          url?: string;
          open: boolean;
        };
      };
      venue?: {
        name: string;
        address?: string;
        geo?: {
          lat: number;
          lng: number;
        };
        mapsUrl?: string;
        embedUrl?: string;
        image?: {
          url: string;
          alt: string;
          width?: number;
          height?: number;
        };
      };
      banner?: {
        url: string;
        alt: string;
        width?: number;
        height?: number;
        variants?: {
          long?: {
            url: string;
            alt: string;
            width?: number;
            height?: number;
          };
          square?: {
            url: string;
            alt: string;
            width?: number;
            height?: number;
          };
        };
      };
      thumbnail?: {
        url: string;
        alt: string;
        width?: number;
        height?: number;
      };
      badges?: {
        url: string;
        alt: string;
        width?: number;
        height?: number;
      }[];
      perks?: string[];
      notes?: string[];
      tracks: {
        id: string;
        label: string;
        color: string;
        frame?: {
          url: string;
          alt: string;
          width?: number;
          height?: number;
        };
        order: number;
      }[];
      speakerFrameDefault?: {
        url: string;
        alt: string;
        width?: number;
        height?: number;
      };
      sections: {
        schedule: boolean;
        speakers: boolean;
        sponsors: boolean;
        partners: boolean;
        faqs: boolean;
        perks: boolean;
        notes: boolean;
        registration: boolean;
      };
      recap?: {
        attendees?: number;
        sessions?: number;
        photosUrl?: string;
        videoUrl?: string;
      };
      nav?: {
        show: boolean;
        label?: string;
        order: number;
      };
      id: string;
    };
    sponsors: {
      id: string;
      name: string;
      tier: 'platinum' | 'gold' | 'silver' | 'bronze' | 'community' | 'venue' | 'media';
      logo: {
        url: string;
        alt: string;
        width?: number;
        height?: number;
      };
      url?: string;
      order: number;
    }[];
    partners: {
      id: string;
      name: string;
      logo: {
        url: string;
        alt: string;
        width?: number;
        height?: number;
      };
      url?: string;
      order: number;
    }[];
    faqs: {
      id: string;
      question: string;
      answer: string;
      order: number;
    }[];
  } | null;
  events: {
    id: string;
    type:
      | 'devfest'
      | 'io-extended'
      | 'build-with-ai'
      | 'cloud'
      | 'meetup'
      | 'workshop'
      | 'study-jam'
      | 'other';
    title: string;
    tagline?: string;
    summary?: string;
    highlight?: string;
    tags?: string[];
    timeZone: string;
    startAt: string;
    endAt: string;
    online?: boolean;
    registration: {
      url?: string;
      opensAt?: string;
      closesAt?: string;
    };
    banner?: {
      url: string;
      alt: string;
      width?: number;
      height?: number;
      variants?: {
        long?: {
          url: string;
          alt: string;
          width?: number;
          height?: number;
        };
        square?: {
          url: string;
          alt: string;
          width?: number;
          height?: number;
        };
      };
    };
    thumbnail?: {
      url: string;
      alt: string;
      width?: number;
      height?: number;
    };
    venue?: {
      name: string;
      address?: string;
    };
    speakerCount: number;
  }[];
  faqs: {
    id: string;
    question: string;
    answer: string;
    order: number;
  }[];
  testimonials: {
    id: string;
    name: string;
    title: string;
    body: string;
    eventLabel?: string;
    edition?: number;
    photo?: {
      url: string;
      alt: string;
      width?: number;
      height?: number;
    };
    featured: boolean;
    order: number;
  }[];
  team: {
    id: string;
    name: string;
    role: 'organizer' | 'volunteer' | 'alumni';
    headline?: string;
    photo: {
      url: string;
      alt: string;
      width?: number;
      height?: number;
    };
    links?: {
      website?: string;
      github?: string;
      linkedin?: string;
      x?: string;
      instagram?: string;
      facebook?: string;
      youtube?: string;
      medium?: string;
    };
    editions?: number[];
    active: boolean;
    order: number;
  }[];
  blogs: {
    id: string;
    title: string;
    brief: string;
    url: string;
    cover?: {
      url: string;
      alt: string;
      width?: number;
      height?: number;
    };
    author: {
      name: string;
      photoUrl?: string;
    };
    publishedAt: string;
    readMinutes?: number;
    tags?: string[];
    pinned: boolean;
    source: 'hashnode';
  }[];
  showcaseFeatured: {
    id: string;
    title: string;
    summary: string;
    body?: string;
    /**
     * @minItems 1
     * @maxItems 8
     */
    team: {
      name: string;
      links?: {
        website?: string;
        github?: string;
        linkedin?: string;
        x?: string;
        instagram?: string;
        facebook?: string;
        youtube?: string;
        medium?: string;
      };
    }[];
    links?: {
      repo?: string;
      demo?: string;
      video?: string;
    };
    /**
     * @maxItems 5
     */
    images?: {
      url: string;
      alt: string;
      width?: number;
      height?: number;
    }[];
    tags?: string[];
    edition?: number;
    eventId?: string;
    featured: boolean;
    order: number;
  }[];
  modules: {
    id: string;
    type: 'cards' | 'gallery' | 'links' | 'richText' | 'showcase' | 'blogs';
    title: string;
    subtitle?: string;
    icon?: string;
    eventId?: string;
    source:
      | {
          kind: 'items';
        }
      | {
          kind: 'inline';
          body: string;
        }
      | {
          kind: 'showcase';
          edition?: number;
          featuredOnly?: boolean;
          limit?: number;
        }
      | {
          kind: 'blogs';
          limit?: number;
          tag?: string;
        };
    placement: {
      app: {
        slot: 'homeCard' | 'eventSection' | 'aboutSection' | 'tab' | 'none';
        order: number;
      };
      web: {
        slot: 'page' | 'homeSection' | 'eventSection' | 'none';
        order: number;
        path?: string;
      };
    };
    minAppBuild?: number;
    enabled: boolean;
    items?: (
      | {
          id: string;
          order: number;
          title: string;
          body?: string;
          image?: {
            url: string;
            alt: string;
            width?: number;
            height?: number;
          };
          url?: string;
          tags?: string[];
        }
      | {
          id: string;
          order: number;
          image: {
            url: string;
            alt: string;
            width?: number;
            height?: number;
          };
          caption?: string;
        }
      | {
          id: string;
          order: number;
          label: string;
          url: string;
          description?: string;
          icon?: string;
        }
    )[];
  }[];
}

export interface Event {
  type:
    | 'devfest'
    | 'io-extended'
    | 'build-with-ai'
    | 'cloud'
    | 'meetup'
    | 'workshop'
    | 'study-jam'
    | 'other';
  title: string;
  tagline?: string;
  summary?: string;
  description?: string;
  highlight?: string;
  techStack?: string[];
  tags?: string[];
  timeZone: string;
  startAt: string;
  endAt: string;
  online?: boolean;
  registration: {
    url?: string;
    opensAt?: string;
    closesAt?: string;
  };
  calls: {
    speakers?: {
      url?: string;
      open: boolean;
    };
    sponsors?: {
      url?: string;
      open: boolean;
    };
    partners?: {
      url?: string;
      open: boolean;
    };
  };
  venue?: {
    name: string;
    address?: string;
    geo?: {
      lat: number;
      lng: number;
    };
    mapsUrl?: string;
    embedUrl?: string;
    image?: {
      url: string;
      alt: string;
      width?: number;
      height?: number;
    };
  };
  banner?: {
    url: string;
    alt: string;
    width?: number;
    height?: number;
    variants?: {
      long?: {
        url: string;
        alt: string;
        width?: number;
        height?: number;
      };
      square?: {
        url: string;
        alt: string;
        width?: number;
        height?: number;
      };
    };
  };
  thumbnail?: {
    url: string;
    alt: string;
    width?: number;
    height?: number;
  };
  badges?: {
    url: string;
    alt: string;
    width?: number;
    height?: number;
  }[];
  perks?: string[];
  notes?: string[];
  tracks: {
    id: string;
    label: string;
    color: string;
    frame?: {
      url: string;
      alt: string;
      width?: number;
      height?: number;
    };
    order: number;
  }[];
  speakerFrameDefault?: {
    url: string;
    alt: string;
    width?: number;
    height?: number;
  };
  sections: {
    schedule: boolean;
    speakers: boolean;
    sponsors: boolean;
    partners: boolean;
    faqs: boolean;
    perks: boolean;
    notes: boolean;
    registration: boolean;
  };
  recap?: {
    attendees?: number;
    sessions?: number;
    photosUrl?: string;
    videoUrl?: string;
  };
  nav?: {
    show: boolean;
    label?: string;
    order: number;
  };
  updatedAt?: string;
}

export interface Faq {
  question: string;
  answer: string;
  order: number;
  updatedAt?: string;
}

export interface ModuleItemCards {
  order: number;
  updatedAt?: string;
  title: string;
  body?: string;
  image?: {
    url: string;
    alt: string;
    width?: number;
    height?: number;
  };
  url?: string;
  tags?: string[];
}

export interface ModuleItemGallery {
  order: number;
  updatedAt?: string;
  image: {
    url: string;
    alt: string;
    width?: number;
    height?: number;
  };
  caption?: string;
}

export interface ModuleItemLinks {
  order: number;
  updatedAt?: string;
  label: string;
  url: string;
  description?: string;
  icon?: string;
}

export interface Module {
  type: 'cards' | 'gallery' | 'links' | 'richText' | 'showcase' | 'blogs';
  title: string;
  subtitle?: string;
  icon?: string;
  eventId?: string;
  source:
    | {
        kind: 'items';
      }
    | {
        kind: 'inline';
        body: string;
      }
    | {
        kind: 'showcase';
        edition?: number;
        featuredOnly?: boolean;
        limit?: number;
      }
    | {
        kind: 'blogs';
        limit?: number;
        tag?: string;
      };
  placement: {
    app: {
      slot: 'homeCard' | 'eventSection' | 'aboutSection' | 'tab' | 'none';
      order: number;
    };
    web: {
      slot: 'page' | 'homeSection' | 'eventSection' | 'none';
      order: number;
      path?: string;
    };
  };
  minAppBuild?: number;
  enabled: boolean;
  updatedAt?: string;
}

export interface Partner {
  name: string;
  logo: {
    url: string;
    alt: string;
    width?: number;
    height?: number;
  };
  url?: string;
  order: number;
  updatedAt?: string;
}

export interface Session {
  title: string;
  description?: string;
  type:
    | 'keynote'
    | 'talk'
    | 'workshop'
    | 'panel'
    | 'lightning'
    | 'break'
    | 'registration'
    | 'networking'
    | 'other';
  startAt: string;
  endAt: string;
  trackId?: string;
  speakerIds: string[];
  room?: string;
  level?: 'beginner' | 'intermediate' | 'advanced';
  slidesUrl?: string;
  videoUrl?: string;
  order: number;
  updatedAt?: string;
}

export interface Showcase {
  title: string;
  summary: string;
  body?: string;
  /**
   * @minItems 1
   * @maxItems 8
   */
  team: {
    name: string;
    links?: {
      website?: string;
      github?: string;
      linkedin?: string;
      x?: string;
      instagram?: string;
      facebook?: string;
      youtube?: string;
      medium?: string;
    };
  }[];
  links?: {
    repo?: string;
    demo?: string;
    video?: string;
  };
  /**
   * @maxItems 5
   */
  images?: {
    url: string;
    alt: string;
    width?: number;
    height?: number;
  }[];
  tags?: string[];
  edition?: number;
  eventId?: string;
  featured: boolean;
  order: number;
  updatedAt?: string;
}

export interface SiteApp {
  schemaVersion: 2;
  minSupportedBuild: number;
  latestBuild: number;
  updateMessage?: string;
  storeUrls: {
    android: string;
    ios?: string;
  };
  disabledModules: string[];
  maintenanceMessage?: string;
  updatedAt?: string;
}

export interface SiteConfig {
  schemaVersion: 3;
  name: string;
  tagline?: string;
  description: string;
  email: string;
  joinUrl: string;
  links: {
    website?: string;
    github?: string;
    linkedin?: string;
    x?: string;
    instagram?: string;
    facebook?: string;
    youtube?: string;
    medium?: string;
  };
  region?: string;
  appLinks?: {
    android?: string;
    ios?: string;
  };
  featuredEventId?: string;
  eventMode: 'auto' | 'on' | 'off';
  eventModeLeadDays?: number;
  sections: {
    team: boolean;
    events: boolean;
    testimonials: boolean;
    faqs: boolean;
    blogs: boolean;
    showcase: boolean;
    pastEvents: boolean;
  };
  updatedAt?: string;
}

export interface Speaker {
  name: string;
  headline?: string;
  company?: string;
  bio?: string;
  photo?: {
    url: string;
    alt: string;
    width?: number;
    height?: number;
  };
  trackId?: string;
  links?: {
    website?: string;
    github?: string;
    linkedin?: string;
    x?: string;
    instagram?: string;
    facebook?: string;
    youtube?: string;
    medium?: string;
  };
  order: number;
  updatedAt?: string;
}

export interface Sponsor {
  name: string;
  tier: 'platinum' | 'gold' | 'silver' | 'bronze' | 'community' | 'venue' | 'media';
  logo: {
    url: string;
    alt: string;
    width?: number;
    height?: number;
  };
  url?: string;
  order: number;
  updatedAt?: string;
}

export interface TeamMember {
  name: string;
  role: 'organizer' | 'volunteer' | 'alumni';
  headline?: string;
  photo: {
    url: string;
    alt: string;
    width?: number;
    height?: number;
  };
  links?: {
    website?: string;
    github?: string;
    linkedin?: string;
    x?: string;
    instagram?: string;
    facebook?: string;
    youtube?: string;
    medium?: string;
  };
  editions?: number[];
  active: boolean;
  order: number;
  updatedAt?: string;
}

export interface Testimonial {
  name: string;
  title: string;
  body: string;
  eventLabel?: string;
  edition?: number;
  photo?: {
    url: string;
    alt: string;
    width?: number;
    height?: number;
  };
  featured: boolean;
  order: number;
  updatedAt?: string;
}
