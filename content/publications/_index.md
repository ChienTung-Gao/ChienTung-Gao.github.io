---
title: Publications
cms_exclude: true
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
    id: papers
    content:
      title: All Publications
      count: 0
      order: desc
      filters:
        folders:
          - publications
    design:
      view: citation
---
