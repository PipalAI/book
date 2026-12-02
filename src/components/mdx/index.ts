import { interactive } from '../interactive';
import Lede from './Lede.astro';
import Learn from './Learn.astro';
import Callout from './Callout.astro';
import DeepDive from './DeepDive.astro';
import Aside from './Aside.astro';
import Figure from './Figure.astro';
import Source from './Source.astro';
import Term from './Term.astro';
import Layer from './Layer.astro';
import Kbd from './Kbd.astro';
import Recap from './Recap.astro';
import Link from './Link.astro';
import Table from './Table.astro';
import Image from './Image.astro';

export const components = {
  Lede, Learn, Callout, DeepDive, Aside, Figure, Source, Term, Layer, Kbd, Recap,
  a: Link, img: Image, table: Table, ...interactive
};
