type Phrase = {
  term: string;
  use: string;
  pattern: string;
  context: string;
  example: string;
};

type Group = {
  id: string;
  title: string;
  purpose: string;
  caution: string;
  practice: string;
  model: string;
  phrases: Phrase[];
};

const groups: {id:string; title:string; purpose:string; caution:string; practice:string; model:string; phrases: [string,string,string,string,string][]}[] = [
  {id:'opening', title:'Opening', purpose:'Introduce your first point or establish a roadmap.', caution:'First and foremost implies priority, not merely the first event.', practice:'Open a meeting about improving release quality.', model:'To begin with, let us review why our recent releases required rework.', phrases:[
    ['To begin with','Neutral opening for the first point','To begin with, + statement','Meetings','To begin with, let us review the current release process.'],
    ['First and foremost','Emphasize the most important point; more emphatic','First and foremost, + statement','Presentations','First and foremost, customer safety must remain our priority.'],
    ['First things first','Friendly, conversational way to prioritize an immediate action','First things first: + action','Daily conversation','First things first: let us agree on a time to meet.'],
    ['First','Simple, natural introduction to a list','First, + statement','Stand-ups','First, I will share what we completed yesterday.']
  ]},
  {id:'adding', title:'Adding information', purpose:'Support a point with another related fact or idea.', caution:'Use furthermore or moreover for related supporting points, not for unrelated topics or chronological steps.', practice:'Add another benefit to your recommendation.', model:'In addition, the proposed approach will shorten the review process.', phrases:[
    ['In addition','Neutral addition; suitable for writing and speaking','In addition, + statement','Emails','In addition, we have updated the user guide.'],
    ['Furthermore','Formal addition used to strengthen an argument','Furthermore, + statement','Presentations','Furthermore, the change will reduce maintenance costs.'],
    ['Moreover','Formal addition, often introducing a stronger reason','Moreover, + statement','Emails','Moreover, the proposal requires no additional budget.'],
    ['Also','Simple, natural addition in conversation','Subject + also + verb','Daily conversation','We also need to book a room.'],
    ['Along with that','Conversational addition linked to the previous activity','Along with that, + statement','Stand-ups','Along with that, we reviewed the API documentation.'],
    ['Apart from that','Introduce an additional point or an exception; context determines meaning','Apart from that, + statement','Meetings','The timeline is tight. Apart from that, I have no concerns.']
  ]},
  {id:'contrast', title:'Contrast', purpose:'Show disagreement, difference or an opposing fact.', caution:'However is not a replacement for and. Avoid joining two independent clauses with only a comma before however.', practice:'Explain that development is complete but testing remains.', model:'Development is complete. However, QA still has two cases to verify.', phrases:[
    ['However','Neutral contrast; common in professional writing','Statement. However, + contrasting statement','Emails','Development is complete. However, QA still has two cases to verify.'],
    ['But','Direct, everyday contrast','Clause, but + clause','Daily conversation','I would like to join, but I have another appointment.'],
    ['On the other hand','Present a different side of the same decision','Statement. On the other hand, + alternative perspective','Meetings','The first option is faster. On the other hand, the second is easier to maintain.'],
    ['In contrast','Highlight a concrete difference between two things','In contrast, + comparison','Technical discussions','The old process requires manual approval. In contrast, the new process is automated.']
  ]},
  {id:'concession', title:'Acknowledging limitations', purpose:'Recognize a drawback while maintaining or qualifying your main point.', caution:'Although introduces a dependent clause; do not add but to the same although construction.', practice:'Recommend a solution despite an implementation risk.', model:'Although the migration requires additional testing, I recommend proceeding in stages.', phrases:[
    ['Having said that','Qualify or temper what you just said','Statement. Having said that, + qualification','Meetings','The deadline is achievable. Having said that, we need to monitor the remaining risks.'],
    ['Nevertheless','Show that a conclusion holds despite an obstacle; formal','Statement. Nevertheless, + statement','Emails','The review took longer than planned. Nevertheless, we completed it before release.'],
    ['Although','Acknowledge a limitation inside a sentence','Although + clause, + main clause','Technical discussions','Although the service is stable, we should continue monitoring it.'],
    ['Even so','Natural spoken alternative to nevertheless','Statement. Even so, + statement','Daily conversation','It is raining. Even so, I would like to go for a walk.']
  ]},
  {id:'sequence', title:'Sequence and time', purpose:'Guide listeners through steps or events in order.', caution:'Subsequently means afterward, not additionally. Eventually means after some time, not in conclusion.', practice:'Describe the steps from development to deployment.', model:'First, finish development. Next, run the tests. After that, prepare the deployment.', phrases:[
    ['Next','Introduce the following step','Next, + action','Presentations','Next, we will review the test results.'],
    ['After that','Refer to the preceding event in natural speech','After that, + statement','Stand-ups','We will finish testing. After that, we will prepare the release.'],
    ['Then','Simple next event or instruction','Then + statement','Daily conversation','Then we can have lunch together.'],
    ['Subsequently','Formal description of a later event','Subject + subsequently + verb','Technical discussions','The team subsequently validated the new configuration.'],
    ['Later on','Refer to an unspecified later time','Later on, + statement','Daily conversation','Later on, we can discuss the weekend plans.'],
    ['Eventually','Describe an outcome reached after time or difficulty','Subject + eventually + verb','Stand-ups','We eventually identified the cause of the intermittent failure.']
  ]},
  {id:'reason', title:'Explaining reasons', purpose:'Explain why something is true or why an action is needed.', caution:'Since can also refer to time; use because when the causal meaning might be ambiguous.', practice:'Explain why the team needs an additional day.', model:'We need another day because two test cases remain unresolved.', phrases:[
    ['Because','Directly state a reason','Main clause + because + reason','Daily conversation','I left early because I had an appointment.'],
    ['Given that','Introduce a known fact as the basis for a decision','Given that + clause, + decision','Meetings','Given that testing is incomplete, I recommend delaying the release.'],
    ['Since','Introduce a reason that is already understood','Since + clause, + main clause','Emails','Since the reviewer is unavailable, could we reschedule?']
  ]},
  {id:'result', title:'Result and purpose', purpose:'Connect an action or fact to its consequence or intended goal.', caution:'So that expresses an intended purpose, not necessarily a result that has already happened.', practice:'Explain the consequence of an unresolved dependency.', model:'A dependency is unavailable. As a result, testing may take longer.', phrases:[
    ['As a result','Describe an observed or expected consequence','Statement. As a result, + consequence','Stand-ups','A dependency is unavailable. As a result, testing may take longer.'],
    ['Therefore','Draw a logical conclusion or decision','Statement. Therefore, + conclusion','Emails','The estimate exceeds our budget. Therefore, we need to revise the scope.'],
    ['Consequently','Formal description of a direct consequence','Statement. Consequently, + outcome','Technical discussions','The connection was interrupted. Consequently, the request could not complete.'],
    ['So','Simple conversational result or decision','Clause, so + clause','Daily conversation','The shop is closed, so let us go somewhere else.'],
    ['So that','Explain what an action is intended to achieve','Action + so that + intended outcome','Emails','I have attached the report so that you can review it before the meeting.']
  ]},
  {id:'example', title:'Giving examples', purpose:'Make a general idea concrete with an illustration.', caution:'Such as introduces examples within a phrase; for example and for instance can introduce a complete sentence.', practice:'Give an example of a common delivery risk.', model:'For instance, a late requirement change can delay testing.', phrases:[
    ['For example','Introduce a specific illustration','For example, + complete statement','Presentations','For example, clearer requirements can reduce rework.'],
    ['For instance','Natural alternative to for example','For instance, + complete statement','Meetings','For instance, we could review the design before implementation.'],
    ['Such as','Introduce items belonging to a broader group','Category + such as + examples','Technical discussions','We monitor metrics such as response time and error rate.']
  ]},
  {id:'clarify', title:'Clarifying', purpose:'Restate or explain an idea so it is easier to understand.', caution:'In other words restates the same meaning; it should not introduce a new argument.', practice:'Explain an API timeout in nontechnical language.', model:'The request timed out. In other words, the response did not arrive in time.', phrases:[
    ['In other words','Restate an idea in simpler terms','In other words, + restatement','Technical discussions','The request timed out. In other words, the response did not arrive in time.'],
    ['To clarify','Resolve an ambiguity or prevent misunderstanding','To clarify, + specific statement','Emails','To clarify, the deadline applies only to the initial draft.'],
    ['What I mean is','Conversational explanation of your intended meaning','What I mean is + clause','Daily conversation','What I mean is that we can leave a little earlier.']
  ]},
  {id:'emphasis', title:'Emphasizing', purpose:'Direct attention toward the most relevant detail.', caution:'More importantly implies a higher priority than the preceding point.', practice:'Highlight the most important release criterion.', model:'Above all, every critical test must pass before release.', phrases:[
    ['In particular','Single out a specific detail','In particular, + statement','Technical discussions','In particular, we should verify the retry behavior.'],
    ['More importantly','Elevate a point above the previous one','More importantly, + statement','Meetings','The change saves time. More importantly, it prevents duplicate work.'],
    ['Above all','Emphasize the highest priority','Above all, + statement','Presentations','Above all, our solution must be easy to use.']
  ]},
  {id:'condition', title:'Conditions', purpose:'State what must be true for an action or result to occur.', caution:'Provided that and as long as introduce conditions, not guarantees.', practice:'Explain the condition for deploying on Friday.', model:'We can release Friday provided that all critical tests pass.', phrases:[
    ['If','Simple condition','If + condition, + result','Daily conversation','If you are free, we can meet after work.'],
    ['Provided that','More formal explicit condition','Main clause + provided that + condition','Emails','We can release Friday provided that all critical tests pass.'],
    ['As long as','Natural condition or sufficient requirement','Main clause + as long as + condition','Meetings','We can use that approach as long as it meets the security requirements.']
  ]},
  {id:'topic', title:'Changing topics', purpose:'Move to a different topic while keeping the discussion clear.', caution:'Regarding is followed by a noun or noun phrase, not a complete sentence.', practice:'Move from delivery status to the budget topic.', model:'Moving on to the budget, we expect no additional costs.', phrases:[
    ['Regarding','Introduce a particular subject; professional','Regarding + noun phrase, + statement','Emails','Regarding the budget, we expect no additional costs.'],
    ['Moving on to','Signal a new topic in a presentation or meeting','Moving on to + topic, + statement','Presentations','Moving on to the timeline, we have three remaining milestones.'],
    ['Speaking of','Natural conversational association with a related topic','Speaking of + topic, + statement','Daily conversation','Speaking of travel, have you booked your tickets?']
  ]},
  {id:'summary', title:'Summarizing and concluding', purpose:'Recap key points or signal the final idea.', caution:'Finally may introduce the last step or point; it does not always summarize. All things considered introduces a balanced judgment.', practice:'Close a discussion about improving team delivery.', model:'To sum up, earlier testing and clearer priorities should improve delivery.', phrases:[
    ['To sum up','Natural spoken summary','To sum up, + key takeaway','Presentations','To sum up, earlier testing and clearer priorities should improve delivery.'],
    ['In conclusion','Formal signal that a discussion is ending','In conclusion, + final message','Presentations','In conclusion, the proposed approach offers the best balance of cost and quality.'],
    ['All things considered','Give a judgment after weighing different factors','All things considered, + judgment','Meetings','All things considered, Tuesday is the more realistic release date.'],
    ['Finally','Introduce the final point or step','Finally, + statement','Stand-ups','Finally, we need to confirm the deployment owner.'],
    ['In summary','Concise written or spoken recap','In summary, + key points','Emails','In summary, the scope is approved and the review is scheduled.']
  ]},
  {id:'action', title:'Moving toward action', purpose:'Shift from discussion or past events to future action.', caution:'Moving forward and going forward describe future practice; use next steps for specific immediate actions.', practice:'End a project review by proposing the next action.', model:'The next step is to confirm the acceptance criteria with QA.', phrases:[
    ['Moving forward','Introduce a future approach or change','Moving forward, + future action','Meetings','Moving forward, we will review risks before each release.'],
    ['Going forward','State an ongoing expectation or policy','Going forward, + future action','Emails','Going forward, please include the target date in your updates.'],
    ['The next step is','Identify one concrete immediate action','The next step is to + verb','Stand-ups','The next step is to confirm the acceptance criteria with QA.']
  ]}
];

export const transitionGroups: Group[] = groups.map(group=>({
  ...group,
  id: 'transition-'+group.id,
  phrases: group.phrases.map(([term,use,pattern,context,example])=>({term,use,pattern,context,example}))
}));
