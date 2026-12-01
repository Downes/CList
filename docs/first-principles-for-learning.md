# First Principles for a Learning Environment

*Every word of this document was written by a human.*

[![](<https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhLW4zuRYXbjGp3KXaxpnKv5-rO49LgLrB5zJhyphenhyphennE5Y7TMZy3Qs22Whm0ldmwk5rqFxz2eshE_lgowDzp997K6mZNEd5D3q-yqj32RIPB-vqRehcU7cAfsbI6M0L02vgspnqkdipku6c7U956910NWF-QOzNu1rFkLGUmD7lypn94g2fs_dndlk/w400-h75/PTTP.png>)](<https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhLW4zuRYXbjGp3KXaxpnKv5-rO49LgLrB5zJhyphenhyphennE5Y7TMZy3Qs22Whm0ldmwk5rqFxz2eshE_lgowDzp997K6mZNEd5D3q-yqj32RIPB-vqRehcU7cAfsbI6M0L02vgspnqkdipku6c7U956910NWF-QOzNu1rFkLGUmD7lypn94g2fs_dndlk/s842/PTTP.png>)

I've been working on CList - short for 'Convergent Discussion List' - for several years now. As always, it has been more about working out my ideas in the form of software than it has been about creating a product or selling an idea.

There's no such thing as first principles, of course. The ideas themselves form a dense web of idealism, practicality, design and aesthetics, and commitment to a way of being and of processes of learning, inference and discovery.

At the same time, to comprehend any web, we need a starting point, and that's what this document is. We're not proposing any sort of order, or even that these principles are prior to any of the others - what is most salient often depends on your perspective and point of view. For now, though, this is the point of entry  into what I've been working on.

So here we go...

## 1. Personal Freedom and Free Learning

There's a lot loaded into these words, and a lot that should not be loaded into them. I use the term 'free' twice to signify, on the one hand, the qualities of liberty and autonomy, and on the other hand, the idea of sharing rather than ownership, of resources and ideas circulated without expectations of reciprocity. 'Free' as in freedom and 'free' as in free beer.

These are both complex concepts; after all, nothing and nobody is completely 'free' in either sense, and maximalist perspectives of either are neither practical nor even ideal. Being completely 'free' means to be without any encumbrance or constraint, yet we willingly enter into arrangements requiring both. Similarly, we require sustenance in order to live, which in our world means an economy and commerce, and none of these things are truly free.

Still, not everything requires encumbrance or constraint, and not everything requires an economy and commerce. This work is dedicated to those things that do not.

### a. Personal Computing

We should be able to own and manage our own computing environment. That does not mean we are *limited* to our own computer environment, but it does mean that we should be able create and manage our computing environment for ourselves without dependence on external services or resources.

This is as much a practical requirement as anything else. In many parts of the world internet access is not a given, connection to external resources is intermittent, and dependence means that when they are not there, the system shuts down. the same applies to online services and proprietary software. If Google decides to shut down a service, if TikTok suddenly becomes illegal, or if Apple suddenly raises prices, if Microsoft is hacked, we are vulnerable in a way we should not be.

So CList is designed in such a way that it can be run completely independently with no requirement for online services. In other words, it can be run locally, using non-proprietary software, with no connectivity at all. It is also designed to run on any computer with a reasonably modern operating system, using open and non-proprietary software.

That does not mean there are no dependencies. It does require a web browser (I thought about building one, or using an application like [Electron](<https://www.electronjs.org/>), but left these aside as impractical - though CList *could* be built as either). What it *does* mean is that it is built out of pure [Javascript](<https://www.w3schools.com/js/>), [CSS](<https://www.w3schools.com/css/>) and [HTML](<https://www.w3schools.com/html/>), without any requirement for specialized libraries such as React or Node. The application, when placed on a computer and opened with a browser, will run.

Additionally, CList should be thought of as a personal application more than as a platform, more similar to your email reader or notepad editor than to Twitter or Facebook. The idea is that each person has their own copy of CList and can manage it for themselves. That doesn't mean you *can't* have more than one person using the same copy - you can, and each person would have their own account. But the idea isn't to put thousands of people on one instance; it is to have thousands of instances, each run locally.

Even if more than one person shares an instance, in all cases, their personal *data* is their own. It can be stored locally, securely encrypted, stored either in CList itself or in a personal filesystem of data storage application. There are no external keys or platforms required for this; CList handles it all.

When operated this way, while people sharing a single instance can interact with each other, they cannot interact with the outside world. Connectivity requires a connection, and CList can't perform magic. So in addition to a completely local environment, CList *can* connect to external services, and *can* store its data in cloud environments. CList itself can run as a web server application. So while connectivity is not required, it is *enabled.*

Personal computing is in the first instance about *agency*. You *can* connect to the internet but you don't have to. You *can* share your instance but you don't have to. You *can* store your data anywhere, but you don't have to.

### b. Independent Services

Although I typically refer to CList as though it were a single thing, it really is not. It is actually a collection of independent services, and what CList is *actually* is a way of connecting these services together. This results in a number of desirable properties.

First, it means that any given service runs independently and can be swapped out for another version of the same service. That allows CList to be constructed and improved incrementally, and it means that people are not locked into a single interpretation of what a service should look like.

Even more importantly, this means that no individual service provider can control the whole service for everyone else. This is a marked distinction from other environments, where there always seems to be *some* component that everyone else must adopt. Then whomever controls that component controls the network.

It is a core design principle for CList that *nobody* can control either the application or the network as a whole. It is open not in the sense of open source or even open access but in the sense of open technology; if you can imagine a way to do something, then you can do it.

What these services have in *common* are interfaces - the protocols that shape content and information flowing from one service to another. These protocols, however, are not *a priori*, are not rigid, and not enforced. The principles connecting services are the same as the principles connecting the internet: each service defines what it accepts, and if something is not what it accepts, it either ignores it or sends back an error (preferably the latter).

People might ask how such a system could possibly work, but it demonstrably *has* worked, not only in the case of internet protocols specifically, but in the case of language and communication generally. There are no laws governing what sort of communication sent by one person may be understood by another, there is only an agreement, usually tacit, to let some symbol or construction stand for or do something.

That doesn't mean we can't talk about these communications, and we do, at length, in the form of dictionaries, taxonomies, protocols, principles, and the rest. But what's important is that while these are useful, they are not required. Or, we could say, they are *descriptive*, but not *normative*. Use them or not, it's up to you - though the advantage is, if you use them, you are more likely to be understood by others.

### c. Privacy

People almost universally claim the right to privacy, and yet no right is more universally violated.

Privacy is an invented principle, and it has to be created; there's no 'natural' existence of privacy beyond perhaps the privacy of our own thoughts (though we betray far more than we know in even our simple words and actions).

Privacy is in many ways core to security, and as such an essential element of agency and freedom. We could argue about this point in any number of ways, and I have.

From a practical perspective, CList addresses privacy through the assertion that each person's data is their own, and as such, no other person has access to that data without consent. By 'data', in this context, we refer to any digital content or record produced by the individual in their CList environment.

Nothing prevents a person from revealing or sharing that data, and much of CList is devoted to methods of doing this. The principle, though, requires that data be disclosed through an actual action, and not (shall we say) 'leaked' or distributed passively as a consequence of the operation of the system.

That is exactly the opposite of how many social networks, platforms and learning environments operates, and turns some well-known features on their head.

Take the concept of 'followers', for example. In social networks, you can know how many people 'follow' you, you can know who they are, and you can address content exclusively to your followers. This does not exist as a default in CList. What and who *you choose* to read and follow is *your business* up to and until you decide to share this information.

We used to have the right to read a book without anyone knowing it, to take notes about it only for ourselves. Digital networks somehow overturned this right, and in the process turned our attention into a product that could be commodified.

Control over followers is how companies like Facebook, LinkedIn and Spotify exercise control over a network. Your information becomes a product bought and sold without your consent, and every action you take online becomes a commercial act.

None of this means you *can't* share what you read with others; CList includes services that make this possible. But nobody has an automatic right to any of your data.

### d. Portability

I first learned of the concept of [lock-in](<https://zhang.ist.psu.edu/teaching/504/readings/Shapiro.pdf>) reading *Information Rules* by Shapiro and Varian back at the dawn of the information economy. This is the idea of making it very difficult, if not impossible, to move from one information service to another. Lock-in is one of the core principles of the commercial internet, and means essentially that *your* data has become *their* property.

Not surprisingly, therefore, data and account portability is a core principle of CList. Anything you own, you should be able to take with you, and use wherever you want. This includes account migration, which is built into CList, and data export, which allows you to choose what format you want to use to save your data for use elsewhere. You don't lose the list of people you follow, any of your content, or any of your preferences.

You should be able to completely remove your presence on your CList instance by yourself, without requiring any other person or organization to approve or undertake an action.

What you *can't* do, though, is move, alter or delete information *other people* have about you in their own data. This includes content or information you may have freely shared with them. True, different legal jurisdictions might create a requirement on others that they delete this information, but this is something that *they* have to do; you can't reach into their system and do it for them.

### e. Personal Identity

In CList, people own their own identity. It is not granted, or issued, or created on your behalf. You manage it, define it as your wish, and share it according to your own preferences.

This is something almost no other platform or environment provides; indeed, the first point of contact with almost any service is to create a permanent and irrevocable identity. And if someone else already has the name 'Stephen', so much the worse for you.

When people own their own environment, people can call themselves whatever they want to (the only limiting case is where people share an environment, where there are practical reasons for wanting unique names, in order to avoid the [case of](<https://www.youtube.com/watch?v=5yyB06HvAjI>) "this is my brother Darryl and my other brother Darryl".

To enable this, and to preserve the principles already listed above, CList supports [Distributed Identities](<https://www.w3.org/TR/did-1.0/>) (DID), a W3C specification that sits alongside the others. The DID has four essential characteristics (quoted):

- decentralized: there should be no central issuing
        agency;
- persistent: the identifier should be inherently persistent, not requiring the continued operation of an underlying organization;
- cryptographically verifiable: it should be possible
        to prove control of the identifier cryptographically;
- resolvable: it should be possible to discover
        metadata about the identifier

CList supports two versions of DID: web, and key. The former allows a person to associate their identity with an online service, which enables others to learn about them; and key is a unique identifier denoting a specific individual that can be signed by that individual to prove ownership.

One useful feature of DID is that it enables an individual to associate themselves with other identities through a mechanism called 'also known as'. Through a single document, a person may post their DID:key along with their identities on other services, including social networks, services, and identity federations such as ORCID.

Ultimately, each person defines their own identity, and defines what other online identities it is associated with, and is hence not dependent on any externally defined identity beyond the need to use that identity to access that external service.

### f. Personal Analytics

There are services like [Bridgy](<https://brid.gy/>) or even [IFTTT](<https://ifttt.ai/>) that offer portability between social networks and services, but in addition to creating a dependence on these service, everything you do is still on someone else's platform, not your own.

The obvious consequence is that you are constrained by their interface. If they don't offer dark mode, or if they use clunky blocky text, there's nothing you can do. It's up to them, not you, whether your data is processed by artificial intelligence. And your agency is, at best, reduced to making choices in predefined options.

But the less obvious consequence is more pernicious. Your tracks, as you traverse from service to service, allows marketers to create what they call a [consumer profile](<https://www.gwi.com/reports/beginners-guide-to-consumer-profiling>) - a picture of you assembled from those data points, that tells them what you like, how you probably vote, and what they can charge you for insurance and even health care.

Your profile should belong to you, but instead it belongs to some marketing agency.

All of this is why CList doesn't just connect services, it brings resources from them into your own environment. They might know you subscribe to an RSS feed but only you know what posts you read. They may know you're on Mastodon but only you know who recommended that link you followed.

What you read, who you connect with, what concepts you think about, even data about when and how often you consult different sources - these should all in the first instance belong to you, to help you understand yourself, and not for someone else to monitor or manage.

This is especially relevant when it comes to learning and research. More and more, people will be evaluated by their global digital footprint, and not just by tests, exams and essays. It takes time to get something right, and it's reasonable to want to work things out in a private space - even while depending on external resources - without being evaluated prematurely. Personal analytics protects your right to that.

In the longer term, this principle will apply to the analytical engines themselves. Today's artificial intelligence companies can learn a lot about you by studying the questions you ask and the services you request - they can even emulate your voice or your writing style. Artificial intelligence won't go away - it is, after all, just math applied to data. But there's no reason to give ourselves to it.

### g. Responsiveness to Needs

The term 'responsiveness' is intended to convey a range of desirable criteria.

In one sense, the software should work quickly and accurately; it should not force a user to sit and wait while it loads, configures itself, accesses databases, performs operations, or produces output. It should not cause the long delays people often experience on government and institutional online services.

To this end, CList is and should be designed to load and deploy resources on an as-needed basis, where possible caching in advance of need, but not forcing users to wait while apps, services and resources are loaded and cached. It should only load code and content related to accounts and services users have specifically selected.

Similarly, people using CList should feel they are able to take control of the software and use it immediately, without being subjected to a long learning process. To this end, the deployment and availability of features is staged and the design and operation are intended to be as intuitive as possible, without the need to memorize menus and icons

For example, it may be used to read and write locally without any account creation. Externally hosted services, including CList's own account storage, are only introduced as a result of an expressed desire to perform functions that need them. The default setting for most services, including all artificial intelligence services, is 'off'.

## 2. Learning Networks

I've written a lot about learning networks over the years, and this isn't the place to repeat all that, but nonetheless it is fundamental that CList is thought of as forming a network rather than a platform. This section explains what that means in terms of core design principles.

### a. Personal Learning

First an explanation of the *reason* why design as a network, rather than a platform, must be the case: a network, far more so than a platform, can *learn* over time, and hence, adapt to changing context, changing needs, and changing preferences. That's why I always come back to the phrase 'learning networks' - they are not merely environments where we learn, but they are also environments that learn from us.

This is the difference between personal learning and personalized learning. When we work with a learning network, *we* create the learning environment to suit our needs and preferences. By contrast, in the case of what people call *personalized* learning, users adapt a single common platform by selecting from a set of limited options within a predefined framework.

In every case, therefore, the design should preference a person's *agency* and *creativity* rather that limiting them to a set of options or decisions.

### b. Goal-Agnostic Design

It is also important to distinguish between a network and a *system*, because they have so many features in common. The key distinction is that a system has a *purpose* or *end -* it is, in a few words, [teleological](<https://philosophyterms.com/teleology/>) and [normative](<https://en.wikipedia.org/wiki/Normativity>). A system - and human and mechanical systems especially - is typically thought of as *designed* and has some concept of what counts as a *good* or *proper* outcome.

There's nothing inherently wrong with this; after all, we would not be able to achieve any desirable outcomes at all if we were not able to design with intent. The problem comes only when the technology we use is designed to serve *someone else's intent*. It then becomes a very small step from 'providing a service' to 'manipulating people toward an outcome'.

It is useful here to distinguish between what CList intends to do and what CList users intend to do. CList is built with specific purposes in mind, those expressed in this document, for example, to preserve privacy, support agency, enable cooperation, and more. But these are not outcomes imposed on users. CList can (and does) support social justice without requiring that users support social justice in order to use it.

The default should be toward a learning environment that is open-ended, and can be used for whatever learning or research objective a person has, by whatever method, where success is determined by the person using it, and not some external standard or criteria.

### c. No Single Point of Failure

There's a famous [xkcd cartoon](<https://xkcd.com/2347/>) called 'Dependency' where "all modern digital infrastructure" depends on "a project some random person in Nebraska has been thanklessly maintaining since 2003". One of CList's core principles is to avoid that kind of dependency.

Several core principles are required to ensure this: redundancy, replacement, and replication. Any part of CList can be reproduced, so there can be more than one instance of any key service. This includes identity services, authentication,. and indices. Any part of CList can be replaced with a different service so there is no one way to perform a function. One editor can be replaced with another, one feed aggregator replaced with another, for example. And all of CList can be replicated, and is expected to be replicated, with each instance, however configured, capable of interacting with the others.

This principle extends to the management and operation of CList. There is no 'owner', no proprietary technology, no trademark to protect or copyright to enforce. It is essential to CList that it *cannot* be acquired; any part of CList that is taken into private ownership can simply reproduced or replaced.

None of this is to say that private and proprietary services cannot interoperate with CList. They can and they do, through [APIs](<https://www.geeksforgeeks.org/software-testing/what-is-an-api/>) and similar mechanisms. CList is designed to facilitate this with account and credential storage and, where possible, creation and management. What CList can do with these services depends on what these services enable; services that operate as a silo (such as X/Twitter, LinkedIn and Facebook) remain outside of CList.

The principle here is that such services remain at the *edge* or *periphery* of CList. Content can be imported and exported from such services, but they do not form a part of CList itself, and no function they provide is essential to the operation of CList. For example, an external service might mediate the transfer of content from a feed to an editor, but they can never be the *only* way to transfer that content from feed to editor.

### d. No Permanent Governing Authority

The topic of governance is one that frequently recurs in fediverse and open social networking circles, not to mention academic and research institutions, but there is not nor should there be a single permanent governing authority legislating any aspect of CList.

This is not a proposal for anarchy. Coordination and agreement are often desirable, and to a large degree, support for any sort of communications network will require *some* degree of consensus among participants. Nothing about CList prevents this from happening (and this document is intended to be a part of that function).

The core principle here is that any sort of governance derives all its authority only from the consent of the governed, and that such consent may be freely withheld by any member of the network. External laws and governments may express requirements and conditions, but these apply only to network *members* under their jurisdiction, not to CList as a whole, as there is no single entity that constitutes 'CList'.

This principle is essential to ensure there is no sense in which an external agency can exercise 'ownership' over CList and subvert the network to serve some commercial or political purpose at the expense of the membership.

Similarly, no form of governance need apply to all aspects of CList; it is entirely conceivable that governance may apply to some subset (say, official translations of terms and meanings; or data models for feed display; or standards for citation and references). Hence, for example, W3C protocols such as HTML and CSS may define some part of CList, IEEE standards such as Learning Object Metadata may govern others.

Again, though, nothing in CList cedes permanent authority to some decision-making body over everybody using the network. Members may follow governance or not, however they wish, and will as a result be connected in some ways but possibly not in others, according to whether they share the same protocols.

### e. Permissionless Participation

The only thing required to be a part of the global community of English speaker is to speak English. It's not even necessary to speak well, or have a full vocabulary. There are no entrance requirements, nor are there any tests that would ban you from speaking English. You can be 'more or less' a member of the English-speaking community to the extend that you understand and be understood by other speakers.

Any person can participate in the global podcasting network simply by posting an RSS feed enclosing URLs pointing to audio downloads. Similarly, any person can become a part of the World Wide Web simply by publishing an HTML document accessible by HTTP protocols. True, there are the internet protocol (IP) and domain name services (DNS) that constitute most of the internet, but there are [alternatives](<https://medium.com/geekculture/fixing-the-broken-web-alternatives-to-dns-and-the-web-3-0-3adc3ef3f620>) to both.

Participation in CList is similarly open; any person can participate by using CList and hence 'speaking' the vocabulary. There are no other conditions.

In practical terms, this means that there are no central registries 'defining' CList. That does not mean that there cannot be indices and registries, and there are parts of CList that depend on these, but they are not centralized, and not required for any CList instance. Crucially, there is no person or agency who can decide whether a member is allowed to offer a feed, host a collection, or deploy an instance.

There are [numerous models](<https://industrialdigitaltwin.org/en/wp-content/uploads/sites/2/2023/06/Decentralized-Registries-Taxonomy-of-decentralized-registries-and-an-architectural-overview_.pdf>) of distributed registries and indices offering solutions to popular questions around governance, discovery and sustainability.

### f. Diversity

CList supports genuine diversity not simply as an ideological principle but as a core design methodology. Central to this is the concept of the 'list', or as it is variously termed, the 'collection'.

There are no prior constraints on what constitutes either entities or collections. Entities and collections may each themselves have their own data models or sets of properties and functions. Entities become members of collections by means of membership, and membership may be whatever a CList instance defines them to be.

This is a pattern seen throughout social media, software services, and human interactions in general. We share collections with each other as feeds, podcasts, calendars, search results, maps, recommendations and more. These collections contain entities as varied as blog posts, references, publications, slide presentations, recipes, events, and again, more. Our membership rules are limited only by our imaginations.

Viewed this way, the many digital and physical formats used to communicate contents and ideas are what we might call '[interchange formats](<https://www.martinreddy.net/gfx/2d/IFF.txt>)' for collections, and not separate models to reconcile. We can express this *idea* using open-ended data models such as [RDF](<https://www.w3.org/RDF/>) or (preferably) [JSON](<https://www.w3schools.com/whatis/whatis_json.asp>) but these are just physical expressions of the idea, not the idea itself.

Diversity, defined as above, is essential because it creates [maximum expressivity](<https://worrydream.com/MediaForThinkingTheUnthinkable/>). Expression, whether in genetics or in logic and linguistics, is how we generate change, and generation of change is necessary for communication, development, growth and learning.

Thus, there is no single ontology that defines all of CList beyond the core requirements to operate in a language at all (which are themselves [founded in set theory](<https://www.cs.ubc.ca/~rxg/cpsc509-spring-2024/ch2-sets.pdf>)). Think of CList as a shared means of expression, rather than a shared classification of the world. Every instance is a potential locus for a new way of expressing ideas, finding patterns or similarities, and creating new types of entities. These regenerate and spread not by *fiat* or design, but through use and replication (and adaptation and change).

### g. Ownership and Sustainability

One of the great challenges of digital technology is the cost of hosting and managing services that scale. We see this challenge over and over again, whether it is website hosting, search services, social networks or artificial intelligence.

Scale cannot be created by serving large numbers of members in a single owned instance without creating a need for finances and resources, which historically has created an ongoing need for business models, sustainability, and often, a commercial model, and ultimately, the [degradation](<https://en.wikipedia.org/wiki/Enshittification>) of the service or resource.

As ownership becomes more centralized, services become less sustainable. This is as true for housing as it is for hosting. Thus CList is designed to support maximally distributed ownership. As mentioned above, the ideal model for CList is 'one instance, one owner'.

In terms of technology, this means that services are designed and focused toward serving a single user, rather than thousands or millions. Online services that connect people, such as collaboration services or exchanges, are designed to replicate rather than scale.

There is no sense in which any particular service is 'the original CList' were every other copy is somehow secondary. The name, code and organization are not trademarked, except in the sense of CC0, where they are public domain, and cannot be owned by anyone.

### h. Preventing Power and Accumulation

Generally, limitations on scale are considered a *feature* in CList rather than a bug, because they prevent [preferential attachment](<https://en.wikipedia.org/wiki/Preferential_attachment>) and [scale-free networks](<https://en.wikipedia.org/wiki/Scale-free_network>). By increasing diversity of connectivity and preferring value based on contribution rather than accumulation, CList is designed to ensure no individual or service becomes unreasonably influential or powerful.

This does not mean that people cannot become popular or that ideas cannot become widespread. Just as a new word or popular meme may spread through a community, they can also spread through CList. What changes is the *method* by which these ideas and concepts travel from person to person. There are various constraints, but the most significant is this: you can say what you want, but you can't force people to listen.

Distributed ownership and small instances do not by themselves ensure that power will not be concentrated in the network. Thorough the history of the internet we have already seen how things like search and discovery, built-in defaults, identity and authentication services, and marketing can push people toward more and more centralized nodes. It is essential CList prefer applications, resources and services that operate on *human* scale, and that people be encouraged to replicate and replace rather than to build for and value greater numbers.

Each instance in CList is designed such that the person *selects* what they want to bring in, rather than filtering what they want to keep out. Thus there is no expectation that any instance of CList will be required to manage all the content that there is on the network, or even a substantial fraction of it. Consumption in CList is human-scaled and human-managed.

## 3. People Talk to People

This is the slogan you will see when you first open CList and it stands in need of an explanation and elucidation. In a nutshell, it represents a reorientation of how we think about knowledge, learning and community. Attention is *not* [all we need](<https://arxiv.org/abs/1706.03762>), if we are to be more than passive subjects.

There are many ways to say this, and I won't list them all. But consider how science seems based more on observation and less on experimentation, on how learning seems based more on content and less on practice, and community (and even identity) based on what be accumulate rather than what we contribute. So much of how we define these seems to be based in what we *consume*. It shouldn't be.

The core idea here is in the first two words: 'people talk' (they do far more than talk, but we'll take this as a starting point). It's *engagement*. It's the idea that reading and writing are one activity, each inseparable from the other, and should take place in the same environment, at the same time.

### a. Facilitate Convergence

In the past I have talked about the learning method based in the AARF principle: aggregate, remix, repurpose, feed forward. It's a concept based on the function of a single node in the network, and has been expressed innumerable times and innumerable ways as the the basis for what some call '[sensemaking](<https://thomasmtaston.medium.com/making-sense-of-all-the-sense-making-c6d6eff2994f>)'. It describes the flow from left to right in the CList environment.

The concept of 'convergence' expresses the intent behind the first steps of that flow. The collection and consumption of digital content and non-digital experience is sometimes represented as 'curation' or even 'filtering', and there is a sense in which this is true, but the value is created through the process of combining and recombining rather than refining and abstracting.

Hence the concept of aggregation and remixing. Convergence is the reason why [the four freedoms](<https://web.archive.org/web/20250317194739/https://www.gnu.org/philosophy/nit-india.html>) are essential to the definition of free software; it's not simply about making copies, it's about combining and improving what has been made. CList is designed to allow a person to bring content from many sources, in many forms, into a single environment, which they control, and where they are not limited in what they can do with that content.

### b. Foster Connection

The *goal* of CList is to foster [connection](<https://files.eric.ed.gov/fulltext/EJ1350294.pdf>) - connections between ideas, connections between people, connections between resources. So the feed reading side of CList is not presented as unalterable text and images, but rather as a stream of *sources* and *inspirations*, and the content creation side of CList is not presented to the user as a blank slate, but rather a place *into which* other resources from other places can be loaded, combined, reshaped and reforged.

The act of what we might call 'annotation' is just as important as the creation of the concept or resource in the first place. It is in part an analysis of the source, through pattern recognition or association with other resources, and in part a synthesis in which one source is combined with others to create something new.

Through connection ideas and concepts flow from one person to the next, and while learning and understanding these ideas is part of the objective, what CList seeks to achieve is *comprehension* of the original source, an understanding that places it into a context and positions it as part of a wider tapestry from which new knowledge and understanding *emerges* rather than being simply transmitted.

What we *add* is as important as what we acquire.

### c. An Ethos of Cooperation

I have in the past [contrasted](<https://publications-cnrc.canada.ca/eng/view/accepted/?id=48e1a4a6-fe00-4bb0-9546-484c4605476d>) cooperation and collaboration, and the distinction here is similar to that between networks and systems, respectively. To quote [MonkWest](<http://cloudhead.headmine.net/post/3279118157/cooperation-vs-collaboration>), "When collaborating, people work together (co-labor) on a single shared goal.When cooperating, people perform together (co-operate) while working on selfish yet common goals." CList supports an ethos of cooperation.

That is not to say collaboration is not enabled - server-based collaborative authoring and content creation services enable multiple people to work on the same resource. This though is only a *part* of what CList supports, and the intent is to create a *fluidity* of collaborative opportunities, rather than to orient users toward one specific project or output. CList is first and foremost a *personal* tool, not a team tool, and supports teams and collaboration through interfaces and connections.

From the perspective, therefore, of CList, all resources have only two permission states: either they are personal and private to the user, or they are 'in the world' somewhere external to CList. It is not the purpose of CList to host and manage collaborative work, and the roles and permissions associated with that. There is no 'external access' supported in CList; the *person*, not the system, shares.

None of this means there is no possibility of shared resources or of collaborative authoring through CList. It is to say that these are managed *externally* to CList, not *by* CList, and that CList users *access* these services, rather than hosting them, via an API or supported application, into the editing and content sharing environment. Thus a CList user is not bound to any of them, and hence, *cooperates* with them, choosing to share or not share as appropriate and relevant.

### d. Local Production, External Submission

Even though a CList user may access a collaborative authoring editing interface, this interface is presented withing the user's *own* environment. The user is not sent elsewhere to interact with an external interface.

That is not to say that such a function is prevented; just as the original version of an article or post may be opened in a new window from a feed, so also a native external editing interface may also be opened in a window of its own. But these are not intended as primary, since interaction between these external interfaces and CList itself is likely to be limited.

The objective of CList is to place authoring, even collaborative authoring, *within* the set of tools and resources available to a CList user. Each CList user will have their own individual set of feeds, search interfaces, and other content resources, in addition to local tools and services, selected and configured to their own preferences.

Consequently, there are also no constraints on where a person in CList can *share* whatever they are working on. Content from the same editing interface, even one in an external collaborative environment, may be exported to local files or storage services and may be published as social media posts, newsletter or blog articles, or formal publications. Confidentiality of collaborative authoring is enforced by *agreement* and *consent*, not technology.

### e. Conversations Extend Beyond Channels

Almost all online media constrains conversations to single channels. CList deliberately breaks that constraint.

Conversations exist *between people* and are organized (if at all) by topic and sources, not by platform, forum, or room. Contributions exist as entities (also known as 'members') in *threads* (also known as 'collections') which may be convergent or divergent, through links or references created as one person comments on zero or more other members or collections.

CList supports conversations through (as described above) unique identifiers for participants, and where possible, unique identifiers for contributions, for example, [DID for resources](<https://w3c-ccg.github.io/did-linked-resources/>) or [content addressing](<https://nhimg.org/glossary/content-addressing/>). Where possible, CList attaches these identifiers to new contributions as they are published in order to facilitate and record provenance and, where desired, versioning.

As discussed previously, contributions may have *multiple* references, hence supporting *convergence* of discussions, as opposed to linear or expanding (traditionally) threaded discussions.

Consequently, nobody owns a conversation, and there is no personal or entity responsible for a conversation (just like in real life). As has been started in the past, each person [owns their own words](<https://www.well.com/articles/community-guidelines/yoyow/>), and is accountable for them. There is no definitive or canonical view of a conversation; each participant may see a different representation of it, according to whom or what they follow, and may organize it differently.

Conversations and links (or references) within them ought to support discovery and investigation (known colloquially as '[going down the rabbit hole](<https://en.wikipedia.org/wiki/Down_the_rabbit_hole>)') and services within CList ought to support this in the form of *ad hoc* feeds wherever possible.

### f. Resource Identity is Static, Resource Identity is Fluid

From the perspective of a given person, the same resource can persist over time, across changes (through versioning, if desired), through different formats, and through publication to different platforms.

Beyond the (optional) identifier, there are no fixed attributes that define a resource; the *same* resource may be expressed (for example) as an image, diagram, video, article or collection. What makes it the same is the user's interpretation of it as the same.

That same resource, as it is distributed to external services at platforms, becomes more fluid. We can talk specifically of three types of data that may be attached to the resource, creating what may be called a '[resource profile](<https://www.downes.ca/post/41750>)'. These are: first party, created by and attesting to the *provenance* of the resource; second party, created by resource users, and attesting to the *use* of the resource; and third party, created by third parties and attesting to the description or classification of the resource.

From the perspective of an individual CList user, first part data concerns resources created in the CList environment, second party data concerns resources aggregated into the environment and acted upon by the user, and third party data concerns data about resources by external people and aggregated into the environment. CList should support the creation and use of all three types of data.

This creates a fluidity of identity; a resource created by a user may have one identity, while a resource accompanied by second or third party data may have another data, and ideally, provenance is preserved by linking to, of referencing, the first identity within the second identity. In other words, resources should travel with their references; the passage of a resource from one environment to another should preserve those relationships.

### g. Connections and Relationships are Content

To associate one resource with another is to create a relationship (two resources may be 'similar', for example, or discuss the same 'topic', or be given the same 'hashtag'). Relationships that are causal are connections. Both relationships are connections are *created* by some person somewhere, and hence, an assertion that two resources are in some way related to each other is a type of content.

What counts as a relationship is not bounded. There can be as many ways to create relationships as there are to create lists (logically, they are the same): by context, role, ordering, annotation, authorship, date, topic, organization, interpretation, or basically anything else. This logic need not be expressed; a person may create a collection simply by grouping some resources together (though for practical purposes any collection will need an identifier).

### h. Technology to the Background

It should not matter how a resource was first published; Clist should provide access to that resource in a form most suited to the reader through the use of standard interfaces and services.

This should be most especially the case in the transition from reader to editor, which should be supported completely by CList, keeping the need to copy and paste between documents (much less applications and services) to the minimum possible.

## 4. Continuous Learning

CList is a personal learning environment, so it is important that it support learning. This is distinct from supporting *education*, which is a socially constructed system of institutions and methods designed to offer instruction and training supporting specific socially desirable outcomes.

That is not to say CList cannot or should not be used for these purposes. It is actually *intended* to support education. But it should be clear that the interests and well-being of an individual learners take priority. CList should be loyal (if one may speak of software in such a way) to the personal user, and not to external institutions, agencies, governments or corporations.

Related to this, CList is intended to remove the *barriers* that make it difficult or impossible for people to learn, investigate, or research whatever they may be interested in. This is the 'free learning' part of CList, also understood in the sense of open learning along with open, or free, learning resources.

### a. A Broader Conception of Learning

Learning is [traditionally depicted](<https://uwaterloo.ca/centre-for-teaching-excellence/catalogs/tip-sheets/blooms-taxonomy>) as the acquisition of a set of knowledge and skills, usually in the cognitive dimension, through a process of exposure, practice, and assessment.

CList comprehends a broader definition of learning, where while this traditional definition may have a place, learning is understood as the *growth* or *development* of the person, rather that the acquisition or accumulation of learning contents. Learning - and learning objectives - are understood as something we want to *be,* or something we want to *do,* in other words, as a concrete physical outcome, rather than some abstraction.

The objective of CList, therefore, is to help us to *do* things, with the understanding that this in turn helps us *become* things. What we want to do, and what we want to become, depends on each of us.

### b. Curriculum and Assessment

[Curriculum](<https://www.unesco.org/en/curriculum/need-know>), broadly conceived, is a structured presentation of learning materials with the intent of producing a measurable improvement in a person's knowledge or skills. This intent is usually expressed as a [learning objective](<https://teaching.uic.edu/cate-teaching-guides/syllabus-course-design/learning-objectives/>). In CList, curriculum is represented as associated collections of resources and activities, presented through feeds and editors.

A learning objective is a fact about the author or the provider of the curriculum, and not a fact about the learner. It is expected that people will have their own reasons for accessing and using curricula, and that for this reason there are no prior constraints imposed by the curriculum authors or providers on how the resources are accessed and used inside CList.

Similarly, while providers may have their own reasons for offering and scoring assessments, these is inside CList no sense of passing or failing, completing or not completing, a course or curriculum. To that end, all assessments or activity reports are private and personal to the CList user unless and until the user explicitly share them with external providers or services.

Just as in a professional community a researcher will not send a publication to a publisher until they are satisfied with its composition and presentation, so also a learner may defer reporting to an educator until they are similarly satisfied. When resources or activity reports (including through xAPI, or through content monitoring services such as TurnItIn) are requested, there must be clear designation of what materials ar to be transferred, and explicit consent provided for that transfer.

It is important to understand that it is ultimately the CList user who determines whether a learning activity has been successful, and that while things like archives, publications and participation may be measurable indicators of learning, there are numerous and equally important, through possibly tacit, indicators such as how we perceive, what we consider when we make judgements, what we feel we can achieve or are capable of doing, and how we feel about what we have done.

### c. Cross Institutional Boundaries

Education today is divided into distinct educational institutions and learners are for the most part expected to apply to and conduct their studies within one of these institutions. This limits opportunity, mobility and community for learners, and a core purpose of CList is to help people cross those boundaries.

All the essential elements of our educational infrastructure today - identity, resources, conversations, and networks, to name a few - should persist across projects, institutions and workplaces. And yet they don't. They typically require that a learner access them from *within* the institutional context, and this creates barriers to learning, based on cost, access to technology, and nationality.

CList is intended to support continuous learning by supporting continuous access to learning resources, including especially those resources created by the learners themselves. Learning communities are not bounded by institutional affiliation, and networks and references persist after a person has ended their affiliation with an institution or workplace.

Institutional participation is encouraged. Schools and workplaces offer valuable services and CList is intended to where possible access these and make them available to learners. This includes course materials, class discussions, readings and references, online seminars and events, and simulated environments and workspaces.

The *intent*, though, is to help transition learning institutions of all types from offering learning services and resources to a limited (and typically paying) clientele to offering these to the community at large as an essential public service, and the mechanism for that is the creation of a personal learning environment where these resources and services can be accessed and used by any member of the community.

### d. Supporting Active Immersive Learning

While passive content consumption is possible in CList, it is discourage, and the placement of content in the same context as communication and creative applications is designed to draw out and encourage people to become a part of the community they are following.

There is no principled distinction between a professional and a learning community in CList, and it is designed in such a way as to enable both within a single context. All activities - teaching and learning, work and demonstration - occur within the same environment. How those contexts are subdivided, if at all, is based on individual user preferences, not by automated classification and segmentation.

This does not preclude the use of [scaffolded](<https://www.niu.edu/citl/resources/guides/instructional-guide/instructional-scaffolding-to-improve-learning.shtml>) learning or simulated environments; reading and editor applications may provide whatever supports the user requires, and the understanding is that these supports may be useful in both the learning and professional context. The decision of whether such supports are required are left to the individual user, who may in turn reply if they choose on the guidance of individuals or the community.

### e. Legitimate Peripheral Participation

Participation in a learning event or activity is often construed as an all-or-nothing proposition. It is important to state that support for active immersive learning is distinct from *requiring* it.

Participants in any activity may, and are expected to, participate to more or less a degree as they choose. It is often a good strategy to observe without interactive prior to jumping into a conversation or a research project. This needs to be enabled without creating a set of expectations or conditions on future participation.

A person may be very active in their own environment without a trace of this activity showing up to the wider community; they may be considering or reflecting on how to respond without committing themselves prematurely. They may participate in a private peer-to-peer conversation without involving the wider group (though we understand that CList has no control over any content that exits the personal environment).

### e. Memory

CList should enable a person to remember what they have done. Some of this should be explicit: at the person's request, CList should enable a person to save or back up records of what they have created, what they have done, or what they have decided. But it should also be helpfully implicit, allowing the user to recover lost documents, save previous versions, and record where a resource has been sent.

This also constitutes an essential constraint on CList: it should not substitute its current state for the user's intended state. What that means is that it should not delete or discard current contents or views (for example, it should not suddenly replace what's on the screen the way LinkedIn does when it refreshes the feed) or automatically repeat actions (for example, saving something twice).

Internally, CList should support [FAIR principles](<https://www.data.cam.ac.uk/about/fair-principles>): for the user, everything in CList should be findable, accessible, interoperable, and reusable. CList should not have secret settings, hidden data, or undocumented constraints. Externally, it is recommended that CList prefer to contribute to and access data repositories that support the same principles, though of course users should not be limited by them.

### f. Shaping the Learning Environment

It is intended that any instance of CList be thought of as a person's *first draft* of what their learning environment should look like.

It is expected and hoped that individual users will be able to use resources accessible within CList, including connection to local or external people and communities, service providers, artificial intelligence, or any other such mechanism to redraw and reshape their learning environment.

It should be *possible*, using only the information and resources available in CList, including documentation and data models, to create new components to either replace existing components to to add new and unplanned capabilities.

### g. Learning Communities

CList is designed with an explicit understanding that learning is not limited to individuals, and that people talking to people constitute a learning network as a community, or in other words, learning communities.

It is desirable therefore to help CList users see their role and participation in these wider communities, by providing ways to view and analyze community-wide patterns and trends. That said, it is beyond the scope of CList itself to provide this capability.

## Some Concluding Remarks

Over the years I have been working on the concept of the personal learning environment I have returned to these core themes many times, from [Nine Rules for Good Technology](<https://www.downes.ca/post/196>) to [The Cyberspace Charter of Rights](<https://www.downes.ca/post/184>) to [Learning Networks Theory and Practice](<https://www.downes.ca/files/slides/2005_03_09_-_palermo.pdf>), and in many more places besides. This is probably the most comprehensive presentation of them, based on practical hands-on work developing such an environment, but it is by no means the first.

What I have observed over the years is two-fold:

- first, there is a clear and obvious desire for personal learning environments along the lines proposed here, whether they are used to support classrooms or MOOCs, research communities, or the neighbourhood football fan club. The Learning and Performance Supports Systems program I led at NRC attracted a lot of excitement and anticipation. I wish we had then what we have now as a foundation to build on.

- second, there is equally no commercial or business case for such a product. Even if I wanted to (which I don't) I could not sell or rent CList as an application or service. Certainly nobody is paying me to do this work! The people who most benefit from an open learning network are those least able to pay for it, and those who could pay for it prefer to preserve some aspect of the service for themselves, which they can control and monetize, or at the very least, maintain their exclusive advantage in some other field.

I don't care about the second, which is why I am working toward the first.

This is a principles document, and it is only a starting point. I have a lot to share and to say about the innumerable technical details that go into realizing a project of this sort. The scope is broad, and the work will likely never end (which, on reflection, makes it the perfect project!). I would imagine there is some flexibility around the edges of the principles described here (there is certainly inconsistency in their application) but mostly to me the work is about solving problems of implementation and, most of all, shaping the vision into something that can be touched and understood by people.

Because, for me, the ultimate proof of the principles is in the application itself. No small number of times have I been told that what I describe here is impossible, unbuildable, and unworkable. For every principle here, there is a set of technical problems to solve.

Some people would declare such a project a success only if it were to become widely used. My definition is much more limited: it is to show the *possibility* of such a system. To have an artifact that I can hold up and say, "Look. Here. You could have this, if this is what you want."

So here, then, are the principles. the starting point. You can view the work in progress at [https://clist.mooc.ca](<https://clist.mooc.ca>) and the messy insides at [https://github.com/Downes](<https://github.com/Downes>)

### A Note About AI

It should be pretty obvious that I could not have built CList without using AI. I've been using a $20 Claude account, a $20 OpenAI account, and whatever Google Search will give me for free (all figures in $US).

AI has made the work *possible*, but not easy. There are records of all my conversations on both paid services so if it ever matters it will be possible to determine what I brought to the development and what AI provided.I will say that a substantial part of the work with AI was to *prevent* it from falling into characteristic coding patterns and UI tropes.

As mentioned at the top, this document was written entirely by me, by hand, in a Blogger interface (another definition of 'success' will be when I eat [my own dogfood](<https://en.wikipedia.org/wiki/Eating_your_own_dog_food>)). That does not mean it was not influenced by AI - it is after all the result of working intensely with AI to build the system it is describing principles for. But I am quite convinced that AI, left to its own devices, would not draft this document, or for that matter create a CList application.

So what is it that I think I've providing that AI can't? I don't believe there are any uniquely human cognitive capacities. Anything we can describe abstractly - and that, nearly as I can judge, includes *all* learning and cognition - can be done by an abstract system, which means a machine. Sure, the way it 'feels' to be a silicon mind may be different than for a carbon-based life form, and what it's like to *be* a computer may be as unlike us as [what it is like to be a bat](<https://philosophy.uconn.edu/wp-content/uploads/sites/365/2020/03/Nagel-What-is-it-like-to-be-a-bat.pdf>), but that is nothing but difference in degree, not substance.

What I bring to the table that is uniquely mine is my perspective, my history, my experience - the *particular way* my neurons are wired together that make me see things, recognize patterns, have dreams, and value what I value. Without that history, these principles get authored differently, and what they build is designed differently.

I hope that one day humanity as a whole will recognize that, and comprehend that what makes us uniquely valuable even in a world filled with AI isn't what makes us the same, but ultimately what makes each one of us different.
