---
title: Projects
date: 2026-12-12
type: landing

sections:
  - block: collection
    id: featured
    content:
      title: Featured Publications
      count: 0
      order: desc
      filters:
        folders:
          - publications
        featured_only: true
    design:
      view: featured-paper
  - block: collection
    content:
      title: Selected Projects
      filters:
        folders:
          - projects
      order: desc
    design:
      view: citation
      show_date: false
---
