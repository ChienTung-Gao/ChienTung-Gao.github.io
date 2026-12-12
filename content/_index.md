---
title: ''
summary: ''
date: 2026-12-12
type: landing

sections:
  - block: resume-biography-3
    content:
      username: me
      text: ''
      headings:
        about: About
        education: Education
        interests: Research interests
    design:
      background:
        gradient_mesh:
          enable: false
      name:
        size: md
      avatar:
        size: medium
        shape: circle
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
      title: Publications
      filters:
        folders:
          - publications
        exclude_featured: true
      order: desc
    design:
      view: citation
  - block: collection
    id: projects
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
